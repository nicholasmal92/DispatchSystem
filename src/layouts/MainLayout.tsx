import type { ReactNode } from 'react';
import Sidebar from '../components/Sidebar';
import TopNav from '../components/TopNav';
import './MainLayout.css';

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="main-layout">
      <Sidebar />
      <div className="main-content">
        <TopNav />
        <div className="page-content">{children}</div>
      </div>
    </div>
  );
}
