'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  RefreshCw, Loader2, Clock, CheckCircle, XCircle, 
  ArrowDownCircle, ArrowUpCircle, Eye, Copy, X,
  Upload, Image, FileImage, ChevronDown, ChevronUp,
  User, Calendar, Network, AlertTriangle, Check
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
  const [expandedCard, setExpandedCard] = useState(null);
  const [actionMode, setActionMode] = useState(null); // 'approve' or 'reject'
  
  // Payment proof for withdrawal approval
  const [paymentProofFile, setPaymentProofFile] = useState(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState(null);
  const fileInputRef = useRef(null);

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

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        toast.error('Please upload JPG, PNG, or WebP image only');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      setPaymentProofFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPaymentProofPreview(e.target?.result);
      reader.readAsDataURL(file);
    }
  };

  const handleApprove = async () => {
    if (type === 'withdrawal' && !paymentProofFile) {
      toast.error('Please upload payment proof screenshot');
      return;
    }

    setActionLoading(true);
    try {
      if (type === 'deposit') {
        const response = await fetch('/api/admin/deposit/approve', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            transactionId: selectedTx._id,
            adminNote
          })
        });

        if (response.ok) {
          toast.success('Deposit approved!');
          handleCloseSheet();
          fetchTransactions();
        } else {
          const data = await response.json();
          toast.error(data.error || 'Failed to approve');
        }
      } else {
        const formData = new FormData();
        formData.append('transactionId', selectedTx._id);
        formData.append('adminNote', adminNote);
        formData.append('paymentProof', paymentProofFile);

        const token = localStorage.getItem('adminToken');
        const response = await fetch('/api/admin/withdrawal/approve', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        });

        if (response.ok) {
          toast.success('Withdrawal approved!');
          handleCloseSheet();
          fetchTransactions();
        } else {
          const data = await response.json();
          toast.error(data.error || 'Failed to approve');
        }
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
        handleCloseSheet();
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

  const handleCloseSheet = () => {
    setSelectedTx(null);
    setActionMode(null);
    setAdminNote('');
    setRejectionReason('');
    setPaymentProofFile(null);
    setPaymentProofPreview(null);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30', label: 'Pending' },
      completed: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/30', label: 'Approved' },
      rejected: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30', label: 'Rejected' }
    };
    return configs[status] || configs.pending;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  };

  const openApproveSheet = (tx) => {
    setSelectedTx(tx);
    setActionMode('approve');
  };

  const openRejectSheet = (tx) => {
    setSelectedTx(tx);
    setActionMode('reject');
  };

  const filterButtons = [
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'all', label: 'All' },
  ];

  return (
    <div className="space-y-4">
      {/* ===== HEADER ===== */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-xl ${type === 'deposit' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
            {type === 'deposit' ? (
              <ArrowDownCircle className="w-5 h-5 text-green-400" />
            ) : (
              <ArrowUpCircle className="w-5 h-5 text-red-400" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white capitalize">{type}s</h2>
            <p className="text-xs text-slate-500">{transactions.length} total</p>
          </div>
        </div>
        <button 
          onClick={fetchTransactions}
          className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white active:scale-95 transition-all"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* ===== FILTER TABS ===== */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {filterButtons.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`
              px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap
              transition-all active:scale-95
              ${statusFilter === filter.value
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }
            `}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* ===== TRANSACTION CARDS ===== */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          <p className="text-slate-500 mt-3">Loading...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="p-4 bg-slate-800/50 rounded-full mb-4">
            {type === 'deposit' ? (
              <ArrowDownCircle className="w-10 h-10 text-slate-600" />
            ) : (
              <ArrowUpCircle className="w-10 h-10 text-slate-600" />
            )}
          </div>
          <p className="text-slate-400 font-medium">No {type}s found</p>
          <p className="text-slate-600 text-sm mt-1">
            {statusFilter !== 'all' ? `No ${statusFilter} ${type}s` : `No ${type}s yet`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => {
            const statusConfig = getStatusConfig(tx.status);
            const isExpanded = expandedCard === tx._id;

            return (
              <Card 
                key={tx._id}
                className={`bg-slate-900/50 border-slate-800 overflow-hidden transition-all duration-200`}
              >
                <CardContent className="p-0">
                  {/* Main Card Content */}
                  <div className="p-4">
                    {/* Top Row - Amount & Status */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        {type === 'deposit' ? (
                          <p className="text-2xl font-bold text-green-400">
                            {tx.originalUsdtAmount || tx.usdtAmount} USDT
                          </p>
                        ) : (
                          <p className="text-2xl font-bold text-red-400">
                            {formatCurrency(tx.inrAmount)}
                          </p>
                        )}
                        {type === 'deposit' && tx.transactionFeeUsdt > 0 && (
                          <p className="text-xs text-yellow-400">
                            Fee: {tx.transactionFeeUsdt} USDT → Net: {tx.netUsdtAmount} USDT
                          </p>
                        )}
                      </div>
                      <Badge className={`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} border`}>
                        {statusConfig.label}
                      </Badge>
                    </div>

                    {/* User & Date Info */}
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400 mb-3">
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        <span className="truncate max-w-[150px]">{tx.userId?.email || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(tx.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                      {type === 'deposit' && (
                        <Badge variant="outline" className="text-xs">
                          {tx.network}
                        </Badge>
                      )}
                    </div>

                    {/* Expand/Collapse for Details */}
                    <button
                      onClick={() => setExpandedCard(isExpanded ? null : tx._id)}
                      className="w-full flex items-center justify-center gap-1 py-2 text-slate-500 text-sm hover:text-slate-300 transition-colors"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          <span>Hide Details</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          <span>Show Details</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-slate-800 pt-4 space-y-3">
                      <div className="text-xs font-mono text-slate-500 bg-slate-800/50 p-2 rounded-lg">
                        ID: {tx.transactionId}
                      </div>

                      {type === 'deposit' && (
                        <>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-slate-800/30 rounded-lg p-2">
                              <p className="text-xs text-slate-500">Rate</p>
                              <p className="text-sm text-white">₹{tx.conversionRate}/USDT</p>
                            </div>
                            <div className="bg-slate-800/30 rounded-lg p-2">
                              <p className="text-xs text-slate-500">INR Credit</p>
                              <p className="text-sm text-cyan-400">{formatCurrency(tx.inrAmount)}</p>
                            </div>
                          </div>

                          {tx.transactionHash && (
                            <div className="bg-slate-800/30 rounded-lg p-3">
                              <p className="text-xs text-slate-500 mb-1">Tx Hash</p>
                              <div className="flex items-center gap-2">
                                <code className="flex-1 text-xs text-white truncate">
                                  {tx.transactionHash}
                                </code>
                                <button 
                                  onClick={() => copyToClipboard(tx.transactionHash)}
                                  className="p-1.5 rounded-lg bg-slate-700 text-slate-400 hover:text-white"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}

                          {tx.screenshot && (
                            <div>
                              <p className="text-xs text-slate-500 mb-2">Proof Screenshot</p>
                              <img 
                                src={tx.screenshot} 
                                alt="Proof" 
                                className="w-full rounded-lg border border-slate-700"
                              />
                            </div>
                          )}
                        </>
                      )}

                      {type === 'withdrawal' && tx.payoutMethodId && (
                        <div className="bg-slate-800/30 rounded-lg p-3">
                          <p className="text-xs text-slate-500 mb-2">
                            Payout: {tx.payoutMethodId.type?.toUpperCase()}
                          </p>
                          {tx.payoutMethodId.type === 'bank' && tx.payoutMethodId.bankDetails && (
                            <div className="space-y-1 text-sm">
                              <p className="text-white">{tx.payoutMethodId.bankDetails.bankName}</p>
                              <p className="text-slate-400">A/C: {tx.payoutMethodId.bankDetails.accountNumber}</p>
                              <p className="text-slate-400">IFSC: {tx.payoutMethodId.bankDetails.ifscCode}</p>
                            </div>
                          )}
                          {tx.payoutMethodId.type === 'upi' && tx.payoutMethodId.upiDetails && (
                            <p className="text-white">{tx.payoutMethodId.upiDetails.upiId}</p>
                          )}
                        </div>
                      )}

                      {tx.paymentProof && (
                        <div>
                          <p className="text-xs text-green-400 mb-2 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Payment Proof
                          </p>
                          <img 
                            src={tx.paymentProof} 
                            alt="Payment proof" 
                            className="w-full rounded-lg border border-green-500/30"
                          />
                        </div>
                      )}

                      {tx.rejectionReason && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                          <p className="text-xs text-red-400 font-semibold mb-1">Rejection Reason</p>
                          <p className="text-sm text-white">{tx.rejectionReason}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Buttons - Only for Pending */}
                  {tx.status === 'pending' && (
                    <div className="flex border-t border-slate-800">
                      <button
                        onClick={() => openApproveSheet(tx)}
                        className="flex-1 flex items-center justify-center gap-2 py-4 text-green-400 font-semibold hover:bg-green-500/10 active:bg-green-500/20 transition-colors"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Approve
                      </button>
                      <div className="w-px bg-slate-800" />
                      <button
                        onClick={() => openRejectSheet(tx)}
                        className="flex-1 flex items-center justify-center gap-2 py-4 text-red-400 font-semibold hover:bg-red-500/10 active:bg-red-500/20 transition-colors"
                      >
                        <XCircle className="w-5 h-5" />
                        Reject
                      </button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ===== BOTTOM SHEET MODAL ===== */}
      {selectedTx && actionMode && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/70 z-[60]"
            onClick={handleCloseSheet}
          />
          
          {/* Bottom Sheet */}
          <div className="fixed bottom-0 left-0 right-0 z-[70] bg-[#0f1419] border-t border-slate-800 rounded-t-3xl max-h-[90vh] overflow-y-auto safe-area-bottom animate-slideUp">
            <div className="p-4">
              {/* Handle */}
              <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto mb-4" />

              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${actionMode === 'approve' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                    {actionMode === 'approve' ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {actionMode === 'approve' ? 'Approve' : 'Reject'} {type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                    </h3>
                    <p className="text-xs text-slate-500">{selectedTx.transactionId}</p>
                  </div>
                </div>
                <button 
                  onClick={handleCloseSheet}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Transaction Summary */}
              <div className="bg-slate-800/50 rounded-2xl p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Amount</p>
                    {type === 'deposit' ? (
                      <p className="text-2xl font-bold text-green-400">{selectedTx.usdtAmount} USDT</p>
                    ) : (
                      <p className="text-2xl font-bold text-red-400">{formatCurrency(selectedTx.inrAmount)}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 mb-1">User</p>
                    <p className="text-white">{selectedTx.userId?.email}</p>
                  </div>
                </div>
              </div>

              {/* Warning for Approval */}
              {actionMode === 'approve' && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-400 font-semibold">Confirm Action</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {type === 'deposit' 
                          ? 'This will credit the user wallet with the converted INR amount.'
                          : 'This will mark the withdrawal as completed.'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Approve Mode */}
              {actionMode === 'approve' && (
                <div className="space-y-4">
                  {/* Payment Proof Upload for Withdrawals */}
                  {type === 'withdrawal' && (
                    <div className="space-y-3">
                      <Label className="text-orange-400 font-semibold flex items-center gap-2">
                        <Upload className="w-4 h-4" />
                        Upload Payment Proof (Required)
                      </Label>
                      
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                      />
                      
                      {!paymentProofPreview ? (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full border-2 border-dashed border-orange-500/50 rounded-2xl p-8 text-center hover:bg-orange-500/5 transition-colors active:scale-[0.98]"
                        >
                          <Image className="w-10 h-10 text-orange-400 mx-auto mb-3" />
                          <p className="text-white font-medium">Tap to upload screenshot</p>
                          <p className="text-xs text-slate-500 mt-1">JPG, PNG, WebP (Max 5MB)</p>
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <img 
                            src={paymentProofPreview} 
                            alt="Payment proof" 
                            className="w-full max-h-48 object-contain rounded-2xl border border-orange-500/30"
                          />
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-green-400 flex items-center gap-1">
                              <Check className="w-4 h-4" />
                              {paymentProofFile?.name}
                            </span>
                            <button
                              onClick={() => {
                                setPaymentProofFile(null);
                                setPaymentProofPreview(null);
                              }}
                              className="text-red-400 text-sm font-medium"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Admin Note */}
                  <div className="space-y-2">
                    <Label className="text-slate-300">Admin Note (Optional)</Label>
                    <Textarea
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-white rounded-xl min-h-[80px]"
                      placeholder="Add a note..."
                    />
                  </div>

                  {/* Approve Button */}
                  <Button
                    onClick={handleApprove}
                    disabled={actionLoading || (type === 'withdrawal' && !paymentProofFile)}
                    className="w-full h-14 bg-green-600 hover:bg-green-700 text-white text-lg font-semibold rounded-2xl disabled:opacity-50"
                  >
                    {actionLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Confirm Approval
                      </>
                    )}
                  </Button>

                  {type === 'withdrawal' && !paymentProofFile && (
                    <p className="text-xs text-yellow-400 text-center">
                      * Payment proof screenshot is required
                    </p>
                  )}
                </div>
              )}

              {/* Reject Mode */}
              {actionMode === 'reject' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-slate-300">Rejection Reason (Required)</Label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-white rounded-xl min-h-[100px]"
                      placeholder="Explain why this is being rejected..."
                    />
                  </div>

                  <Button
                    onClick={handleReject}
                    disabled={actionLoading || !rejectionReason.trim()}
                    className="w-full h-14 bg-red-600 hover:bg-red-700 text-white text-lg font-semibold rounded-2xl disabled:opacity-50"
                  >
                    {actionLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 mr-2" />
                        Confirm Rejection
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
