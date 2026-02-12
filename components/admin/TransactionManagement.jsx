'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  RefreshCw, Loader2, Clock, CheckCircle, XCircle, 
  ArrowDownCircle, ArrowUpCircle, Eye, ExternalLink, Copy
} from 'lucide-react';
import { toast } from 'sonner';

export default function TransactionManagement({ type, getAuthHeaders }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [selectedTx, setSelectedTx] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, [statusFilter, type]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      let url = `/api/admin/transactions?type=${type}`;
      if (statusFilter !== 'all') url += `&status=${statusFilter}`;

      const response = await fetch(url, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions || []);
      }
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      const endpoint = type === 'deposit' 
        ? '/api/admin/deposit/approve'
        : '/api/admin/withdrawal/approve';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          transactionId: selectedTx._id,
          adminNote
        })
      });

      if (response.ok) {
        toast.success(`${type === 'deposit' ? 'Deposit' : 'Withdrawal'} approved`);
        setSelectedTx(null);
        setAdminNote('');
        fetchTransactions();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to approve');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide rejection reason');
      return;
    }

    setActionLoading(true);
    try {
      const endpoint = type === 'deposit'
        ? '/api/admin/deposit/reject'
        : '/api/admin/withdrawal/reject';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          transactionId: selectedTx._id,
          rejectionReason
        })
      });

      if (response.ok) {
        toast.success(`${type === 'deposit' ? 'Deposit' : 'Withdrawal'} rejected`);
        setSelectedTx(null);
        setRejectionReason('');
        fetchTransactions();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to reject');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock, label: 'PENDING' },
      completed: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle, label: 'APPROVED' },
      rejected: { color: 'bg-red-500/10 text-red-400 border-red-500/20', icon: XCircle, label: 'REJECTED' }
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} border`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${type === 'deposit' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
            {type === 'deposit' ? (
              <ArrowDownCircle className="w-6 h-6 text-green-400" />
            ) : (
              <ArrowUpCircle className="w-6 h-6 text-red-400" />
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white capitalize">{type} Management</h2>
            <p className="text-sm text-slate-500">{transactions.length} transactions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] bg-slate-800/50 border-slate-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={fetchTransactions} variant="outline" className="border-slate-700">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Transactions List */}
      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p>No {statusFilter !== 'all' ? statusFilter : ''} {type}s found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx._id}
                  className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left Side - Info */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-slate-700 text-slate-300 font-mono text-xs">
                          {tx.transactionId}
                        </Badge>
                        {getStatusBadge(tx.status)}
                      </div>
                      <p className="text-sm text-slate-400">{tx.userId?.email || 'Unknown User'}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(tx.createdAt).toLocaleString('en-IN')}
                      </p>
                    </div>

                    {/* Middle - Amount Details */}
                    {type === 'deposit' && (
                      <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                        <div className="bg-slate-900/50 rounded-lg p-2">
                          <p className="text-xs text-slate-500">Original</p>
                          <p className="text-white font-medium">{tx.originalUsdtAmount || tx.usdtAmount} USDT</p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-2">
                          <p className="text-xs text-slate-500">Fee</p>
                          <p className="text-yellow-400 font-medium">{tx.transactionFeeUsdt || 0} USDT</p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-2">
                          <p className="text-xs text-slate-500">Net</p>
                          <p className="text-green-400 font-medium">{tx.netUsdtAmount || tx.usdtAmount} USDT</p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-2">
                          <p className="text-xs text-slate-500">INR Credit</p>
                          <p className="text-cyan-400 font-bold">{formatCurrency(tx.inrAmount)}</p>
                        </div>
                      </div>
                    )}

                    {type === 'withdrawal' && (
                      <div className="flex-1">
                        <div className="bg-slate-900/50 rounded-lg p-3 inline-block">
                          <p className="text-xs text-slate-500">Amount</p>
                          <p className="text-xl font-bold text-red-400">{formatCurrency(tx.inrAmount)}</p>
                          {tx.payoutMethodId && (
                            <p className="text-xs text-slate-400 mt-1">
                              via {tx.payoutMethodId.type?.toUpperCase()}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Right Side - Actions */}
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => setSelectedTx(tx)}
                        className="bg-slate-700 hover:bg-slate-600"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      {tx.status === 'pending' && (
                        <>
                          <Button 
                            size="sm" 
                            onClick={() => { setSelectedTx(tx); }}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => { setSelectedTx(tx); }}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Detail Dialog */}
      <Dialog open={!!selectedTx} onOpenChange={() => { setSelectedTx(null); setAdminNote(''); setRejectionReason(''); }}>
        <DialogContent className="bg-slate-900 border-slate-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {type === 'deposit' ? (
                <ArrowDownCircle className="w-5 h-5 text-green-400" />
              ) : (
                <ArrowUpCircle className="w-5 h-5 text-red-400" />
              )}
              {selectedTx?.transactionId}
            </DialogTitle>
          </DialogHeader>

          {selectedTx && (
            <div className="space-y-4">
              {/* Status & User */}
              <div className="flex items-center justify-between">
                {getStatusBadge(selectedTx.status)}
                <p className="text-sm text-slate-400">{selectedTx.userId?.email}</p>
              </div>

              {/* Deposit Details */}
              {type === 'deposit' && (
                <div className="bg-slate-800/50 rounded-xl p-4 space-y-3">
                  <h4 className="text-sm font-semibold text-cyan-400">Deposit Details</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-slate-500">Original Amount</p>
                      <p className="text-white font-bold">{selectedTx.originalUsdtAmount || selectedTx.usdtAmount} USDT</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Transaction Fee</p>
                      <p className="text-yellow-400 font-bold">{selectedTx.transactionFeeUsdt || 0} USDT</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Net Amount</p>
                      <p className="text-green-400 font-bold">{selectedTx.netUsdtAmount || selectedTx.usdtAmount} USDT</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Conversion Rate</p>
                      <p className="text-white">₹{selectedTx.conversionRate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Network</p>
                      <Badge className="bg-slate-700">{selectedTx.network}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">INR Credit</p>
                      <p className="text-cyan-400 font-bold text-lg">{formatCurrency(selectedTx.inrAmount)}</p>
                    </div>
                  </div>

                  {/* Transaction Hash */}
                  {selectedTx.transactionHash && (
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Transaction Hash</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 text-xs text-white bg-slate-900 p-2 rounded break-all">
                          {selectedTx.transactionHash}
                        </code>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => copyToClipboard(selectedTx.transactionHash)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Screenshot */}
                  {selectedTx.screenshot && (
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Screenshot Proof</p>
                      <img 
                        src={selectedTx.screenshot} 
                        alt="Transaction proof" 
                        className="max-w-full rounded-lg border border-slate-700"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Withdrawal Details */}
              {type === 'withdrawal' && (
                <div className="bg-slate-800/50 rounded-xl p-4 space-y-3">
                  <h4 className="text-sm font-semibold text-orange-400">Withdrawal Details</h4>
                  <div>
                    <p className="text-xs text-slate-500">Amount</p>
                    <p className="text-2xl font-bold text-red-400">{formatCurrency(selectedTx.inrAmount)}</p>
                  </div>
                  
                  {selectedTx.payoutMethodId && (
                    <div className="bg-slate-900/50 rounded-lg p-3">
                      <p className="text-xs text-slate-500 mb-2">Payout Method: {selectedTx.payoutMethodId.type?.toUpperCase()}</p>
                      {selectedTx.payoutMethodId.type === 'bank' && selectedTx.payoutMethodId.bankDetails && (
                        <div className="space-y-1 text-sm">
                          <p className="text-white">Bank: {selectedTx.payoutMethodId.bankDetails.bankName}</p>
                          <p className="text-slate-300">A/C: {selectedTx.payoutMethodId.bankDetails.accountNumber}</p>
                          <p className="text-slate-300">IFSC: {selectedTx.payoutMethodId.bankDetails.ifscCode}</p>
                          <p className="text-slate-300">Name: {selectedTx.payoutMethodId.bankDetails.accountName}</p>
                        </div>
                      )}
                      {selectedTx.payoutMethodId.type === 'upi' && selectedTx.payoutMethodId.upiDetails && (
                        <p className="text-white">UPI ID: {selectedTx.payoutMethodId.upiDetails.upiId}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Rejection Reason if rejected */}
              {selectedTx.status === 'rejected' && selectedTx.rejectionReason && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                  <p className="text-xs text-red-400 font-semibold mb-1">Rejection Reason</p>
                  <p className="text-white">{selectedTx.rejectionReason}</p>
                </div>
              )}

              {/* Admin Actions for Pending */}
              {selectedTx.status === 'pending' && (
                <div className="space-y-4 pt-4 border-t border-slate-700">
                  {/* Approve */}
                  <div>
                    <Label className="text-slate-300">Admin Note (Optional)</Label>
                    <Textarea
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-white"
                      placeholder="Add a note..."
                      rows={2}
                    />
                    <Button
                      onClick={handleApprove}
                      disabled={actionLoading}
                      className="w-full mt-2 bg-green-600 hover:bg-green-700"
                    >
                      {actionLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                      Approve {type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                    </Button>
                  </div>

                  {/* Reject */}
                  <div>
                    <Label className="text-slate-300">Rejection Reason (Required)</Label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-white"
                      placeholder="Provide reason for rejection..."
                      rows={2}
                    />
                    <Button
                      onClick={handleReject}
                      disabled={actionLoading || !rejectionReason.trim()}
                      className="w-full mt-2 bg-red-600 hover:bg-red-700"
                    >
                      {actionLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
                      Reject {type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
