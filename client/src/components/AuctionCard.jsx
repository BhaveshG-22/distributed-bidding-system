import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

function AuctionCard({ auction }) {
  const timeRemaining = formatDistanceToNow(new Date(auction.endTime), {
    addSuffix: true,
  });

  return (
    <Link to={`/auctions/${auction._id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden">
        <div className="h-48 bg-gray-200 flex items-center justify-center">
          {auction.images && auction.images.length > 0 ? (
            <img
              src={auction.images[0]}
              alt={auction.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-400 text-xl">No Image</span>
          )}
        </div>

        <div className="p-4">
          <h3 className="text-xl font-semibold text-gray-800 mb-2 truncate">
            {auction.title}
          </h3>

          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {auction.description}
          </p>

          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500">Current Bid:</span>
            <span className="text-xl font-bold text-blue-600">
              ${auction.currentPrice}
            </span>
          </div>

          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500">Bids:</span>
            <span className="text-sm font-semibold text-gray-700">
              {auction.totalBids}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Ends:</span>
            <span className="text-sm font-semibold text-gray-700">
              {timeRemaining}
            </span>
          </div>

          <div className="mt-3">
            <span
              className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                auction.status === 'active'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {auction.status.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default AuctionCard;
