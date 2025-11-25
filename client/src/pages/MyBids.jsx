import { useEffect, useState } from 'react';
import { bidAPI } from '../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

function MyBids() {
  const [activeBids, setActiveBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveBids();
  }, []);

  const fetchActiveBids = async () => {
    try {
      const response = await bidAPI.getUserActiveBids();
      setActiveBids(response.data.auctions);
    } catch (error) {
      toast.error('Failed to fetch your bids');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Active Bids</h1>

      {activeBids.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          You don't have any active bids
        </div>
      ) : (
        <div className="space-y-4">
          {activeBids.map((auction) => (
            <div key={auction._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <Link
                    to={`/auctions/${auction._id}`}
                    className="text-2xl font-bold text-blue-600 hover:underline"
                  >
                    {auction.title}
                  </Link>
                  <p className="text-gray-600 mt-2">
                    Seller: {auction.seller?.username}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-3xl font-bold text-green-600">
                    ${auction.currentPrice}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    You're winning!
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-between items-center">
                <span className="text-gray-600">
                  Ends {formatDistanceToNow(new Date(auction.endTime), { addSuffix: true })}
                </span>
                <Link
                  to={`/auctions/${auction._id}`}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg"
                >
                  View Auction
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBids;
