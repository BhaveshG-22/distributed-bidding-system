import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { auctionAPI, bidAPI } from '../services/api';
import socketService from '../services/socket';
import useAuthStore from '../store/useAuthStore';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

function AuctionDetail() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuthStore();
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuctionDetails();

    // Connect to WebSocket
    if (isAuthenticated && user) {
      socketService.connect(user._id);
    }

    // Join auction room
    socketService.joinAuction(id);

    // Listen for bid updates
    socketService.on('bidPlaced', handleBidUpdate);

    return () => {
      socketService.leaveAuction(id);
      socketService.off('bidPlaced', handleBidUpdate);
    };
  }, [id]);

  const fetchAuctionDetails = async () => {
    try {
      const response = await auctionAPI.getAuctionById(id);
      setAuction(response.data.auction);
      setBids(response.data.recentBids || []);
      setBidAmount((response.data.auction.currentPrice + response.data.auction.bidIncrement).toString());
    } catch (error) {
      toast.error('Failed to load auction');
    } finally {
      setLoading(false);
    }
  };

  const handleBidUpdate = (data) => {
    // Update auction price in real-time
    setAuction((prev) => ({
      ...prev,
      currentPrice: data.amount,
      totalBids: (prev?.totalBids || 0) + 1,
    }));

    // Refresh bids
    fetchAuctionDetails();

    toast.success('New bid placed!');
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to place a bid');
      return;
    }

    try {
      await bidAPI.placeBid(id, { amount: parseFloat(bidAmount) });
      toast.success('Bid placed successfully!');
      setBidAmount((parseFloat(bidAmount) + auction.bidIncrement).toString());
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to place bid');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  if (!auction) {
    return <div className="text-center py-12 text-gray-500">Auction not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Image and Details */}
        <div>
          <div className="bg-gray-200 h-96 rounded-lg flex items-center justify-center mb-6">
            {auction.images && auction.images.length > 0 ? (
              <img
                src={auction.images[0]}
                alt={auction.title}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <span className="text-gray-400 text-2xl">No Image</span>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{auction.title}</h1>
            <p className="text-gray-600 mb-4">{auction.description}</p>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Category:</span>
                <span className="font-semibold">{auction.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Starting Price:</span>
                <span className="font-semibold">${auction.startingPrice}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Bids:</span>
                <span className="font-semibold">{auction.totalBids}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Ends:</span>
                <span className="font-semibold">
                  {formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Bidding */}
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Current Bid</h2>
            <div className="text-5xl font-bold text-blue-600 mb-6">
              ${auction.currentPrice}
            </div>

            {auction.status === 'active' && (
              <form onSubmit={handlePlaceBid} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2">Your Bid</label>
                  <input
                    type="number"
                    step="0.01"
                    min={auction.currentPrice + auction.bidIncrement}
                    required
                    className="w-full px-4 py-3 border rounded-lg text-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Minimum bid: ${auction.currentPrice + auction.bidIncrement}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={!isAuthenticated}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold text-xl disabled:opacity-50"
                >
                  {isAuthenticated ? 'Place Bid' : 'Login to Bid'}
                </button>
              </form>
            )}

            {auction.status === 'ended' && (
              <div className="text-center py-4">
                <span className="inline-block px-6 py-3 bg-gray-100 text-gray-800 rounded-lg text-xl font-semibold">
                  Auction Ended
                </span>
                {auction.winner && (
                  <p className="mt-4 text-gray-600">
                    Winner: {auction.winner.username}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Bid History */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Bids</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {bids.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No bids yet</p>
              ) : (
                bids.map((bid) => (
                  <div
                    key={bid._id}
                    className="flex justify-between items-center border-b pb-2"
                  >
                    <div>
                      <p className="font-semibold">{bid.bidder?.username}</p>
                      <p className="text-sm text-gray-500">
                        {formatDistanceToNow(new Date(bid.timestamp), { addSuffix: true })}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-blue-600">
                      ${bid.amount}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuctionDetail;
