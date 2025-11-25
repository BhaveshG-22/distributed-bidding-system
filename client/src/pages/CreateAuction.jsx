import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auctionAPI } from '../services/api';
import toast from 'react-hot-toast';

function CreateAuction() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Electronics',
    startingPrice: '',
    reservePrice: '',
    bidIncrement: '10',
    startTime: '',
    endTime: '',
  });

  const categories = ['Electronics', 'Fashion', 'Home', 'Sports', 'Art', 'Collectibles', 'Other'];

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...formData,
        startingPrice: parseFloat(formData.startingPrice),
        reservePrice: formData.reservePrice ? parseFloat(formData.reservePrice) : null,
        bidIncrement: parseFloat(formData.bidIncrement),
      };

      await auctionAPI.createAuction(data);
      toast.success('Auction created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create auction');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Create New Auction</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <div>
          <label className="block text-gray-700 mb-2">Title *</label>
          <input
            type="text"
            required
            className="w-full px-4 py-2 border rounded-lg"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-2">Description *</label>
          <textarea
            required
            rows={4}
            className="w-full px-4 py-2 border rounded-lg"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 mb-2">Category *</label>
            <select
              className="w-full px-4 py-2 border rounded-lg"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Bid Increment *</label>
            <input
              type="number"
              step="0.01"
              required
              className="w-full px-4 py-2 border rounded-lg"
              value={formData.bidIncrement}
              onChange={(e) => setFormData({ ...formData, bidIncrement: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 mb-2">Starting Price *</label>
            <input
              type="number"
              step="0.01"
              required
              className="w-full px-4 py-2 border rounded-lg"
              value={formData.startingPrice}
              onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Reserve Price (optional)</label>
            <input
              type="number"
              step="0.01"
              className="w-full px-4 py-2 border rounded-lg"
              value={formData.reservePrice}
              onChange={(e) => setFormData({ ...formData, reservePrice: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 mb-2">Start Time *</label>
            <input
              type="datetime-local"
              required
              className="w-full px-4 py-2 border rounded-lg"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">End Time *</label>
            <input
              type="datetime-local"
              required
              className="w-full px-4 py-2 border rounded-lg"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold"
        >
          Create Auction
        </button>
      </form>
    </div>
  );
}

export default CreateAuction;
