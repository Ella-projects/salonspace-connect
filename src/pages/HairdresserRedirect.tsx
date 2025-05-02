
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingState from '@/components/shared/LoadingState';

export default function HairdresserRedirect() {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect to the correct dashboard URL
    navigate('/hairdresser-dashboard', { replace: true });
  }, [navigate]);

  return <LoadingState message="Redirecting to dashboard..." />;
}
