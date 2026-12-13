import React, { useContext } from 'react';
import { AppContext } from '../AppContext';

const Navbar = () => {
  const { setActivePanel } = useContext(AppContext);
  return (
    <nav className="glass-panel" style={{ height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 60, borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
      <a className="sw-brand" href="#home" aria-label="SafeWalk home">
        <img src="/safewalk.svg" alt="" />Safe<span>Walk</span>
      </a>
      <div style={{ flex: 1, maxWidth: '400px', margin: '0 20px' }}>
        <input type="text" placeholder="Search areas..." style={{ width: '100%', background: 'rgba(0,0,0,0.2)' }} />
      </div>
      <div style={{ display: 'flex', gap: '15px' }}>

        <button onClick={() => setActivePanel('advisor')}>AI Advisor</button>
        <button onClick={() => setActivePanel('reports')}>Reports</button>
        <button onClick={() => setActivePanel('contacts')}>Contacts</button>
      </div>
    </nav>
  );
};

export default Navbar;
