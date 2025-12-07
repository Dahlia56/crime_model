import { ShieldCheck, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Header() {
  return (
    <header className="flex items-center justify-between h-16 px-4 md:px-6 border-b bg-card shadow-md z-10">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-20 w-8 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">Crime-Dash SA</h1>
      </div>
      <div>
        
      </div>
    </header>
  );
}
