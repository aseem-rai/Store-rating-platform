import React from 'react';
import '../styles/Components.css';

const RatingComponent = ({ onSubmit, currentRating, loading, onCancel }) => {
  const [rating, setRating] = React.useState(currentRating || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }
    onSubmit(rating);
  };

  return (
    <div className="rating-modal">
      <div className="rating-content">
        <h3>{currentRating ? 'Modify Your Rating' : 'Rate This Store'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="rating-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <label key={star} className="star-label">
                <input
                  type="radio"
                  name="rating"
                  value={star}
                  checked={rating === star}
                  onChange={() => setRating(star)}
                />
                <span className={`star ${star <= rating ? 'filled' : ''}`}>
                  ⭐
                </span>
              </label>
            ))}
          </div>
          <div className="rating-buttons">
            <button type="submit" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Rating'}
            </button>
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RatingComponent;
