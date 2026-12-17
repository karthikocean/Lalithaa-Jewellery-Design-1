import { useState } from 'react';
import { CheckCircle2, Send, X } from 'lucide-react';
import { formatINR } from '../../data/productsData';
import './EnquiryModal.css';

const SHOWROOMS = [
  'Chennai — T. Nagar Flagship',
  'Chennai — Mount Road',
  'Bengaluru — Jayanagar',
  'Hyderabad — Banjara Hills',
  'Coimbatore — Cross Cut Road',
  'Video Consultation (Online)',
];

function EnquiryModal({ product, onClose }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    showroom: SHOWROOMS[0],
    notes: `I would like to enquire about ${product.name} (${product.sku}).`,
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="enquiry-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Enquire about ${product.name}`}
      onClick={onClose}
    >
      <div className="enquiry-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="enquiry-close-btn"
          aria-label="Close enquiry modal"
          onClick={onClose}
        >
          <X size={18} strokeWidth={1.6} />
        </button>

        {!submitted ? (
          <>
            <div className="enquiry-header">
              <span className="enquiry-eyebrow">PRIVATE CONCIERGE</span>
              <h2 className="enquiry-title">Enquire About This Creation</h2>
              <div className="enquiry-product-chip">
                <img
                  src={product.image}
                  alt={product.name}
                  className="enquiry-chip-img"
                />
                <div className="enquiry-chip-meta">
                  <span className="enquiry-chip-sku">{product.sku}</span>
                  <strong className="enquiry-chip-name">{product.name}</strong>
                  <span className="enquiry-chip-price">
                    {formatINR(product.price)} · {product.metal}
                  </span>
                </div>
              </div>
            </div>

            <form className="enquiry-form" onSubmit={handleSubmit}>
              <div className="enquiry-row">
                <label className="enquiry-field">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Your name"
                  />
                </label>

                <label className="enquiry-field">
                  <span>Phone / WhatsApp *</span>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="+91 98765 43210"
                  />
                </label>
              </div>

              <div className="enquiry-row">
                <label className="enquiry-field">
                  <span>Email Address</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                  />
                </label>

                <label className="enquiry-field">
                  <span>Preferred Showroom</span>
                  <select
                    value={form.showroom}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, showroom: e.target.value }))
                    }
                  >
                    {SHOWROOMS.map((room) => (
                      <option key={room} value={room}>
                        {room}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="enquiry-field">
                <span>Message / Customisation Request</span>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, notes: e.target.value }))
                  }
                />
              </label>

              <button type="submit" className="enquiry-submit-btn">
                <Send size={15} strokeWidth={1.6} />
                <span>Request Private Appointment</span>
              </button>
            </form>
          </>
        ) : (
          <div className="enquiry-success">
            <CheckCircle2 size={44} strokeWidth={1.4} className="enquiry-success-icon" />
            <h2 className="enquiry-title">Enquiry Received</h2>
            <p className="enquiry-success-text">
              Our senior jewellery concierge at <strong>{form.showroom}</strong>{' '}
              will contact you shortly regarding <strong>{product.name}</strong>.
            </p>
            <button
              type="button"
              className="enquiry-submit-btn"
              onClick={onClose}
            >
              Return to Creation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default EnquiryModal;
