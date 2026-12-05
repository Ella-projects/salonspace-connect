
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export default function PaymentCancelPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <XCircle className="h-16 w-16 text-muted-foreground" />
          </div>
          <CardTitle className="text-center text-2xl font-medium">Payment cancelled</CardTitle>
          <CardDescription className="text-center">
            You left checkout before paying
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center mb-4">
            You have not been charged
          </p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={() => navigate('/search')}>
            Back to search
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
