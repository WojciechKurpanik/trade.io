import { Outlet } from 'react-router-dom';
import StarField from '../landing/StarField';
import DisclaimerBanner from './DisclaimerBanner';
import TopBar from './TopBar';
import Footer from './Footer';

export default function AppShell() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <StarField density={0.4} />
      <DisclaimerBanner />
      <TopBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
