import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CreditCard, DollarSign, FileText, RefreshCw, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Booking } from "@/lib/supabase/types";

interface PaymentRecord {
  id: string;
  booking_reference?: string;
  reference: string; // This is the field that exists in the database
  payment_amount: number;
  salon_owner_paid: boolean;
  salon_owner_payment_date: string | null;
  created_at: string;
  payment_transfer_id?: string;
  payment_transfer_status?: string;
  salon_id: string;
  hairdresser?: {
    full_name: string;
    email: string;
  } | null;
}

export default function PaymentDashboard() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  // Fetch payment records
  useEffect(() => {
    fetchPayments();
  }, [profile]);

  const fetchPayments = async () => {
    if (!profile?.id) return;
    
    setLoading(true);
    
    try {
      // First get all salons owned by this user
      const { data: salons, error: salonsError } = await supabase
        .from('salons')
        .select('id')
        .eq('owner_id', profile.id);
      
      if (salonsError || !salons?.length) {
        console.error('Error fetching salons:', salonsError);
        setLoading(false);
        return;
      }
      
      // Get all bookings for these salons
      const salonIds = salons.map(salon => salon.id);
      
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          hairdresser:hairdresser_id (full_name, email)
        `)
        .in('salon_id', salonIds)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching payments:', error);
        toast({
          title: "Error loading payments",
          description: "Could not fetch your payment history.",
          variant: "destructive",
        });
      } else {
        // Process the data and handle potential errors in the hairdresser field
        const processedData: PaymentRecord[] = (data || []).map(item => {
          // Handle possible error in the hairdresser field
          let hairdresserData = null;
          
          if (typeof item.hairdresser === 'object' && item.hairdresser !== null) {
            // Check if the hairdresser object has the required properties
            const hairdresserObj = item.hairdresser as any; // Use 'any' temporarily to avoid TS errors
            if (hairdresserObj && 'full_name' in hairdresserObj && 'email' in hairdresserObj) {
              hairdresserData = {
                full_name: String(hairdresserObj.full_name || ''),
                email: String(hairdresserObj.email || '')
              };
            }
          }
            
          return {
            ...item,
            booking_reference: item.reference,
            hairdresser: hairdresserData
          } as PaymentRecord;
        });
        
        setPayments(processedData);
      }
    } catch (err) {
      console.error('Unexpected error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const processPayment = async (bookingReference: string, salonId: string, amount: number) => {
    setProcessing(bookingReference);
    
    try {
      const { data, error } = await supabase.functions.invoke("process-salon-payment", {
        body: {
          salonId,
          amount,
          bookingReference,
        },
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      if (data.success) {
        toast({
          title: "Payment processed",
          description: "The payment has been transferred to your account.",
        });
        // Refresh the payment list
        fetchPayments();
      } else {
        toast({
          title: "Payment processing failed",
          description: data.message || "There was an issue processing the payment.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      toast({
        title: "Error processing payment",
        description: "There was a problem transferring the payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setProcessing(null);
    }
  };
  
  // Calculate payment statistics
  const totalEarnings = payments.reduce((sum, payment) => sum + payment.payment_amount, 0);
  const paidPayments = payments.filter(p => p.salon_owner_paid);
  const pendingPayments = payments.filter(p => !p.salon_owner_paid);
  const totalPaid = paidPayments.reduce((sum, payment) => sum + payment.payment_amount, 0);
  const totalPending = pendingPayments.reduce((sum, payment) => sum + payment.payment_amount, 0);

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Payment Dashboard</CardTitle>
          </div>
          <Button variant="outline" size="sm" onClick={fetchPayments} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
        <CardDescription>
          Track and manage payments for your salon bookings
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* Payment stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <Card className="bg-green-50 dark:bg-green-900/10 border-green-100 dark:border-green-900/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-green-800 dark:text-green-400">Total Earnings</p>
                <DollarSign className="h-4 w-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-green-900 dark:text-green-300 mt-2">
                ${(totalEarnings / 100).toFixed(2)}
              </p>
              <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                {payments.length} bookings
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Paid</p>
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">
                ${(totalPaid / 100).toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {paidPayments.length} payments
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Pending</p>
                <FileText className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-2xl font-bold mt-2">
                ${(totalPending / 100).toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {pendingPayments.length} payments pending
              </p>
            </CardContent>
          </Card>
        </div>
        
        {pendingPayments.length > 0 && (
          <Alert className="mb-4 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/30">
            <AlertCircle className="h-4 w-4 text-blue-500" />
            <AlertDescription>
              You have {pendingPayments.length} pending payments. Set up Stripe Connect for automatic payouts or process them manually.
            </AlertDescription>
          </Alert>
        )}
        
        {/* Recent payments table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Loading payment history...
                  </TableCell>
                </TableRow>
              ) : payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No payment records found.
                  </TableCell>
                </TableRow>
              ) : (
                payments.slice(0, 10).map(payment => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      {format(new Date(payment.created_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      {payment.hairdresser?.full_name || 'Unknown Client'}
                    </TableCell>
                    <TableCell>
                      ${(payment.payment_amount / 100).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {payment.salon_owner_paid ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Paid
                          {payment.salon_owner_payment_date && 
                            ` on ${format(new Date(payment.salon_owner_payment_date), 'MMM d')}`}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                          {payment.payment_transfer_status === 'failed' ? 'Failed' : 'Pending'}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {!payment.salon_owner_paid && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          disabled={processing === payment.reference}
                          onClick={() => processPayment(
                            payment.reference, 
                            payment.salon_id, 
                            payment.payment_amount
                          )}
                        >
                          {processing === payment.reference ? 'Processing...' : 'Process Payment'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
