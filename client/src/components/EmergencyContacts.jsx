import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { PhoneIcon, MessageIcon, CloseIcon } from './Icons';

const EmergencyContacts = () => {
  const { setActivePanel } = useContext(AppContext);
  const [contacts, setContacts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sw_contacts') || '[]');
    } catch { return []; }
  });
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const addContact = () => {
    if (!name.trim() || !phone.trim()) return;
    const updated = [...contacts, { id: Date.now(), name: name.trim(), phone: phone.trim() }];
    setContacts(updated);
    localStorage.setItem('sw_contacts', JSON.stringify(updated));
    setName('');
    setPhone('');
  };

  const removeContact = (id) => {
    const updated = contacts.filter(c => c.id !== id);
    setContacts(updated);
    localStorage.setItem('sw_contacts', JSON.stringify(updated));
  };

  return (
    <div className="modal-backdrop" onClick={() => setActivePanel(null)}>
      <div className="surface-card modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PhoneIcon size={18} color="var(--primary-light)" />
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.05rem' }}>Emergency Contacts</h3>
          </div>
          <button type="button" onClick={() => setActivePanel(null)} aria-label="Close contacts" style={{ color: 'var(--text-muted)', padding: '4px' }}>
            <CloseIcon size={18} />
          </button>
        </div>

        {/* National Emergency Numbers */}
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '10px', padding: '12px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            National Helplines (India)
          </div>
          {[
            { label: 'Emergency (All)', number: '112' },
            { label: 'Police', number: '100' },
            { label: 'Women Helpline', number: '1091' },
            { label: 'Ambulance', number: '102' },
            { label: 'Fire', number: '101' },
          ].map(({ label, number }) => (
            <div key={number} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{label}</span>
              <a href={`tel:${number}`} style={{ textDecoration: 'none' }}>
                <button type="button" className="tabular-nums" style={{ background: 'var(--danger-red-dark)', color: '#FFFFFF', padding: '5px 12px', borderRadius: '7px', fontSize: '12px', fontWeight: '600', minHeight: '32px' }}>
                  Call {number}
                </button>
              </a>
            </div>
          ))}
        </div>

        {/* Saved Contacts */}
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Trusted Family &amp; Friends
          </div>
          {contacts.length === 0 ? (
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '10px' }}>No personal contacts added yet.</p>
          ) : (
            contacts.map(c => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-elevated)', padding: '10px 12px', borderRadius: '10px', marginBottom: '8px', gap: '8px', border: '1px solid var(--border)' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '13.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</div>
                  <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.phone}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  <a href={`tel:${c.phone}`} style={{ textDecoration: 'none' }}>
                    <button type="button" aria-label={`Call ${c.name}`} style={{ background: 'var(--safety-green)', color: '#FFFFFF', padding: '8px 11px', borderRadius: '8px', display: 'inline-flex', minHeight: '36px', alignItems: 'center' }}>
                      <PhoneIcon size={15} />
                    </button>
                  </a>
                  <a href={`https://wa.me/${c.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                    <button type="button" aria-label={`Message ${c.name}`} style={{ background: '#16A34A', color: '#FFFFFF', padding: '8px 11px', borderRadius: '8px', display: 'inline-flex', minHeight: '36px', alignItems: 'center' }}>
                      <MessageIcon size={15} />
                    </button>
                  </a>
                  <button type="button" onClick={() => removeContact(c.id)} aria-label={`Remove ${c.name}`} style={{ background: 'rgba(239, 68, 68, 0.16)', color: '#FCA5A5', padding: '8px 10px', borderRadius: '8px', display: 'inline-flex', minHeight: '36px', alignItems: 'center' }}>
                    <CloseIcon size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Contact */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Add Contact
          </div>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={e => setName(e.target.value)}
            style={{ width: '100%', marginBottom: '8px', fontSize: '13px' }}
          />
          <input
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            style={{ width: '100%', marginBottom: '10px', fontSize: '13px' }}
          />
          <button
            type="button"
            onClick={addContact}
            className="hover-glow"
            style={{ background: 'var(--primary)', padding: '11px', borderRadius: '10px', color: '#FFFFFF', fontWeight: '600', width: '100%', fontSize: '13.5px', minHeight: '44px' }}
          >
            Add Emergency Contact
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencyContacts;
