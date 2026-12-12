import { useState } from 'react';

function StarRating({ rating }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = Math.max(0, 5 - full - half);

  return (
    <div className="text-warning mb-2">
      {Array.from({ length: full }).map((_, i) => (
        <i key={`f-${i}`} className="bi bi-star-fill"></i>
      ))}
      {half === 1 && <i className="bi bi-star-half"></i>}
      {Array.from({ length: empty }).map((_, i) => (
        <i key={`e-${i}`} className="bi bi-star"></i>
      ))}
    </div>
  );
}

export default function ReviewSection({ reviews, onReviewAdded }) {
  const [showForm, setShowForm] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          rating: Number(rating),
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit review.');

      onReviewAdded(data);
      setAuthorName('');
      setRating(5);
      setComment('');
      setShowForm(false);
      setFeedback({ type: 'success', text: 'Thank you for your review!' });
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="reviews"
      className="py-5 border-top border-bottom"
      style={{ backgroundColor: '#eae6db' }}
    >
      <div className="container">
        <div className="text-center mb-4">
          <h2 className="fw-bold text-sage">What Our Customers Say</h2>
          <p className="text-muted mb-3">
            Trusted reviews from verified community members
          </p>
          <button
            type="button"
            className="btn btn-sage btn-sm"
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? 'Close Review Form' : '+ Write a Review'}
          </button>
        </div>

        {feedback && (
          <div className={`alert alert-${feedback.type} col-md-6 mx-auto`}>
            {feedback.text}
          </div>
        )}

        {showForm && (
          <div className="card border-0 shadow-sm p-4 mb-4 col-md-6 mx-auto">
            <h5 className="fw-bold mb-3">Leave a Review</h5>
            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-7">
                  <label className="form-label">Your Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Hamza"
                    required
                  />
                </div>
                <div className="col-md-5">
                  <label className="form-label">Rating (1–5)</label>
                  <select
                    className="form-select"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4.5}>4.5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Comment</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-brown btn-sm"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        <div className="row g-4">
          {reviews.map((review) => (
            <div key={review.id} className="col-md-4">
              <div
                className="card border-0 p-4 h-100 shadow-sm"
                style={{ backgroundColor: '#f5f2eb' }}
              >
                <StarRating rating={Number(review.rating) || 5} />
                <p className="card-text text-secondary">"{review.comment}"</p>
                <h6 className="fw-bold text-brown mb-0 mt-auto">
                  - {review.authorName}
                </h6>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
