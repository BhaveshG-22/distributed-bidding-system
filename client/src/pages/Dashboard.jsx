import { useEffect, useState } from 'react';
import { auctionAPI } from '../services/api';
import AuctionCard from '../components/AuctionCard';
import toast from 'react-hot-toast';

function Dashboard() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyAuctions();
  }, []);

  const fetchMyAuctions = async () => {
    try {
      const response = await auctionAPI.getUserAuctions();
      setAuctions(response.data.auctions);
    } catch (error) {
      toast.error('Failed to fetch your auctions');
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Auctions</h1>

      {auctions.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          You haven't created any auctions yet
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {auctions.map((auction) => (
            <AuctionCard key={auction._id} auction={auction} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
