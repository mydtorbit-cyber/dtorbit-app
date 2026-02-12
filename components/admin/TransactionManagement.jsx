'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  RefreshCw, Loader2, Clock, CheckCircle, XCircle, 
  ArrowDownCircle, ArrowUpCircle, Eye, Copy, X,
  Upload, Image, FileImage, ChevronDown, ChevronUp,
  User, Calendar, AlertTriangle, Check, ExternalLink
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
  const [actionMode, setActionMode] = useState(null);
  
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
          body: JSON.stringify({ transactionId: selectedTx._id, adminNote })
        });
        if (response.ok) {
          toast.success('Deposit approved!');
          handleCloseModal();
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
          handleCloseModal();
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
      const endpoint = type === 'deposit' ? '/api/admin/deposit/reject' : '/api/admin/withdrawal/reject';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ transactionId: selectedTx._id, rejectionReason })
      });

      if (response.ok) {
        toast.success(`${type === 'deposit' ? 'Deposit' : 'Withdrawal'} rejected`);
        handleCloseModal();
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

  const handleCloseModal = () => {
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
      pending: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30', label: 'Pending', icon: Clock },
      completed: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/30', label: 'Approved', icon: CheckCircle },
      rejected: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30', label: 'Rejected', icon: XCircle }
    };
    return configs[status] || configs.pending;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  };

  const openActionModal = (tx, mode) => {
    setSelectedTx(tx);
    setActionMode(mode);
  };

  const filterButtons = [
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'all', label: 'All' },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* ===== HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${type === 'deposit' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
            {type === 'deposit' ? (
              <ArrowDownCircle className="w-6 h-6 text-green-400" />
            ) : (
              <ArrowUpCircle className="w-6 h-6 text-red-400" />
            )}
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white capitalize">{type} Management</h2>
            <p className="text-xs text-slate-500">{transactions.length} transactions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Desktop Filter */}
          <div className="hidden md:block">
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
          </div>
          <Button onClick={fetchTransactions} variant="outline" size="icon" className="border-slate-700">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Mobile Filter Tabs */}
      <div className="md:hidden flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {filterButtons.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setStatusFilter(filter.value)}
            className={`
              px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap
              transition-all active:scale-95
              ${statusFilter === filter.value
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800 text-slate-400'
              }
            `}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* ===== LOADING STATE ===== */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
          <p className="text-slate-500 mt-3">Loading...</p>
        </div>
      )}

      {/* ===== EMPTY STATE ===== */}
      {!loading && transactions.length === 0 && (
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
      )}

      {/* ========================================
          DESKTOP TABLE VIEW (md and above)
          ======================================== */}
      {!loading && transactions.length > 0 && (
        <Card className="hidden md:block bg-[#0f1419] border-slate-800/50">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">Transaction</th>
                    <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">User</th>
                    <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">Amount</th>
                    {type === 'deposit' && (
                      <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">Network</th>
                    )}
                    <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">Status</th>
                    <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">Date</th>
                    <th className="text-right py-4 px-4 text-xs font-medium text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => {
                    const statusConfig = getStatusConfig(tx.status);
                    const StatusIcon = statusConfig.icon;
                    return (
                      <tr key={tx._id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-slate-700 text-slate-300 font-mono text-xs">
                              {tx.transactionId?.substring(0, 12)}...
                            </Badge>
                            {tx.paymentProof && (
                              <Badge className="bg-green-500/10 text-green-400 border-green-500/20 border">
                                <FileImage className="w-3 h-3" />
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-white">{tx.userId?.email || 'Unknown'}</p>
                        </td>
                        <td className="py-4 px-4">
                          {type === 'deposit' ? (
                            <div>
                              <p className="text-lg font-bold text-green-400">{tx.originalUsdtAmount || tx.usdtAmount} USDT</p>
                              {tx.transactionFeeUsdt > 0 && (
                                <p className="text-xs text-slate-500">Fee: {tx.transactionFeeUsdt} USDT</p>
                              )}
                            </div>
                          ) : (
                            <p className="text-lg font-bold text-red-400">{formatCurrency(tx.inrAmount)}</p>
                          )}
                        </td>
                        {type === 'deposit' && (
                          <td className="py-4 px-4">
                            <Badge variant="outline" className="text-xs">{tx.network}</Badge>
                          </td>
                        )}
                        <td className="py-4 px-4">
                          <Badge className={`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} border`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusConfig.label}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-slate-400">
                            {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                          </p>
                          <p className="text-xs text-slate-600">
                            {new Date(tx.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => openActionModal(tx, 'view')}
                              className="bg-slate-700 hover:bg-slate-600"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            {tx.status === 'pending' && (
                              <>
                                <Button 
                                  size="sm" 
                                  onClick={() => openActionModal(tx, 'approve')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => openActionModal(tx, 'reject')}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ========================================
          MOBILE CARD VIEW (below md)
          ======================================== */}
      {!loading && transactions.length > 0 && (
        <div className="md:hidden space-y-3">
          {transactions.map((tx) => {
            const statusConfig = getStatusConfig(tx.status);
            const isExpanded = expandedCard === tx._id;

            return (
              <Card key={tx._id} className="bg-slate-900/50 border-slate-800 overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-4">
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
                            Fee: {tx.transactionFeeUsdt} → Net: {tx.netUsdtAmount} USDT
                          </p>
                        )}
                      </div>
                      <Badge className={`${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} border`}>
                        {statusConfig.label}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400 mb-3">
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        <span className="truncate max-w-[140px]">{tx.userId?.email || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(tx.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                      {type === 'deposit' && (
                        <Badge variant="outline" className="text-xs">{tx.network}</Badge>
                      )}
                    </div>

                    <button
                      onClick={() => setExpandedCard(isExpanded ? null : tx._id)}
                      className="w-full flex items-center justify-center gap-1 py-2 text-slate-500 text-sm"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      <span>{isExpanded ? 'Hide' : 'Show'} Details</span>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-slate-800 pt-4 space-y-3">
                      <div className="text-xs font-mono text-slate-500 bg-slate-800/50 p-2 rounded-lg">
                        ID: {tx.transactionId}
                      </div>

                      {type === 'deposit' && tx.transactionHash && (
                        <div className="bg-slate-800/30 rounded-lg p-3">
                          <p className="text-xs text-slate-500 mb-1">Tx Hash</p>
                          <div className="flex items-center gap-2">
                            <code className="flex-1 text-xs text-white truncate">{tx.transactionHash}</code>
                            <button 
                              onClick={() => copyToClipboard(tx.transactionHash)}
                              className="p-1.5 rounded-lg bg-slate-700 text-slate-400"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {tx.screenshot && (
                        <div>
                          <p className="text-xs text-slate-500 mb-2">Proof Screenshot</p>
                          <img src={tx.screenshot} alt="Proof" className="w-full rounded-lg border border-slate-700" />
                        </div>
                      )}

                      {tx.paymentProof && (
                        <div>
                          <p className="text-xs text-green-400 mb-2 flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Payment Proof
                          </p>
                          <img src={tx.paymentProof} alt="Payment proof" className="w-full rounded-lg border border-green-500/30" />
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

                  {tx.status === 'pending' && (
                    <div className="flex border-t border-slate-800">
                      <button
                        onClick={() => openActionModal(tx, 'approve')}
                        className="flex-1 flex items-center justify-center gap-2 py-4 text-green-400 font-semibold hover:bg-green-500/10 active:bg-green-500/20 transition-colors"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Approve
                      </button>
                      <div className="w-px bg-slate-800" />
                      <button
                        onClick={() => openActionModal(tx, 'reject')}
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

      {/* ========================================
          ACTION MODAL (Responsive)
          ======================================== */}
      {selectedTx && actionMode && (
        <>
          {/* Desktop Modal */}
          <div className="hidden md:block">
            <div className="fixed inset-0 bg-black/60 z-[60]" onClick={handleCloseModal} />
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${actionMode === 'approve' ? 'bg-green-500/20' : actionMode === 'reject' ? 'bg-red-500/20' : 'bg-slate-800'}`}>
                    {actionMode === 'approve' ? <CheckCircle className="w-5 h-5 text-green-400" /> :
                     actionMode === 'reject' ? <XCircle className="w-5 h-5 text-red-400" /> :
                     <Eye className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {actionMode === 'approve' ? 'Approve' : actionMode === 'reject' ? 'Reject' : 'View'} {type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                    </h3>
                    <p className="text-xs text-slate-500">{selectedTx.transactionId}</p>
                  </div>
                </div>
                <button onClick={handleCloseModal} className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Transaction Details */}
              <div className="bg-slate-800/50 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Amount</p>
                    {type === 'deposit' ? (
                      <p className="text-2xl font-bold text-green-400">{selectedTx.usdtAmount} USDT</p>
                    ) : (
                      <p className="text-2xl font-bold text-red-400">{formatCurrency(selectedTx.inrAmount)}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">User</p>
                    <p className="text-white font-medium">{selectedTx.userId?.email}</p>
                  </div>
                </div>
              </div>

              {/* Screenshots */}
              {selectedTx.screenshot && (
                <div className="mb-4">
                  <p className="text-xs text-slate-500 mb-2">User Screenshot</p>
                  <img src={selectedTx.screenshot} alt="Proof" className="max-h-64 rounded-lg border border-slate-700" />
                </div>
              )}

              {selectedTx.paymentProof && (
                <div className="mb-4">
                  <p className="text-xs text-green-400 mb-2 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Admin Payment Proof
                  </p>
                  <img src={selectedTx.paymentProof} alt="Payment proof" className="max-h-64 rounded-lg border border-green-500/30" />
                </div>
              )}

              {/* Approve Form */}
              {actionMode === 'approve' && (
                <div className="space-y-4">
                  {type === 'withdrawal' && (
                    <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                      <Label className="text-orange-400 font-semibold flex items-center gap-2 mb-3">
                        <Upload className="w-4 h-4" />
                        Upload Payment Proof (Required)
                      </Label>
                      <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
                      {!paymentProofPreview ? (
                        <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-orange-500/50 rounded-xl p-6 text-center hover:bg-orange-500/5">
                          <Image className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                          <p className="text-white">Click to upload screenshot</p>
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <img src={paymentProofPreview} alt="Preview" className="max-h-40 rounded-lg border border-orange-500/30 mx-auto" />
                          <Button onClick={() => { setPaymentProofFile(null); setPaymentProofPreview(null); }} variant="ghost" size="sm" className="text-red-400">
                            Remove
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <Label className="text-slate-300">Admin Note (Optional)</Label>
                    <Textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} className="bg-slate-800 border-slate-700 text-white mt-1" placeholder="Add a note..." />
                  </div>

                  <Button onClick={handleApprove} disabled={actionLoading || (type === 'withdrawal' && !paymentProofFile)} className="w-full h-12 bg-green-600 hover:bg-green-700">
                    {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5 mr-2" />Approve</>}
                  </Button>
                </div>
              )}

              {/* Reject Form */}
              {actionMode === 'reject' && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-slate-300">Rejection Reason (Required)</Label>
                    <Textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="bg-slate-800 border-slate-700 text-white mt-1" placeholder="Explain why..." />
                  </div>
                  <Button onClick={handleReject} disabled={actionLoading || !rejectionReason.trim()} className="w-full h-12 bg-red-600 hover:bg-red-700">
                    {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><XCircle className="w-5 h-5 mr-2" />Reject</>}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Bottom Sheet */}
          <div className="md:hidden">
            <div className="fixed inset-0 bg-black/70 z-[60]" onClick={handleCloseModal} />
            <div className="fixed bottom-0 left-0 right-0 z-[70] bg-[#0f1419] border-t border-slate-800 rounded-t-3xl max-h-[90vh] overflow-y-auto safe-area-bottom animate-slideUp">
              <div className="p-4">
                <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto mb-4" />

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${actionMode === 'approve' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                      {actionMode === 'approve' ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {actionMode === 'approve' ? 'Approve' : 'Reject'} {type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                      </h3>
                      <p className="text-xs text-slate-500">{selectedTx.transactionId}</p>
                    </div>
                  </div>
                  <button onClick={handleCloseModal} className="p-2 rounded-xl bg-slate-800 text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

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

                {actionMode === 'approve' && (
                  <div className="space-y-4">
                    {type === 'withdrawal' && (
                      <div className="space-y-3">
                        <Label className="text-orange-400 font-semibold flex items-center gap-2">
                          <Upload className="w-4 h-4" />
                          Payment Proof (Required)
                        </Label>
                        <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
                        {!paymentProofPreview ? (
                          <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-orange-500/50 rounded-2xl p-8 text-center">
                            <Image className="w-10 h-10 text-orange-400 mx-auto mb-3" />
                            <p className="text-white font-medium">Tap to upload</p>
                          </button>
                        ) : (
                          <div className="space-y-2">
                            <img src={paymentProofPreview} alt="Preview" className="w-full max-h-48 object-contain rounded-2xl border border-orange-500/30" />
                            <button onClick={() => { setPaymentProofFile(null); setPaymentProofPreview(null); }} className="text-red-400 text-sm">Remove</button>
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <Label className="text-slate-300">Admin Note (Optional)</Label>
                      <Textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} className="bg-slate-800 border-slate-700 text-white rounded-xl mt-1" placeholder="Add a note..." />
                    </div>

                    <Button onClick={handleApprove} disabled={actionLoading || (type === 'withdrawal' && !paymentProofFile)} className="w-full h-14 bg-green-600 hover:bg-green-700 text-lg font-semibold rounded-2xl">
                      {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5 mr-2" />Confirm Approval</>}
                    </Button>
                  </div>
                )}

                {actionMode === 'reject' && (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-slate-300">Rejection Reason (Required)</Label>
                      <Textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="bg-slate-800 border-slate-700 text-white rounded-xl mt-1 min-h-[100px]" placeholder="Explain why..." />
                    </div>
                    <Button onClick={handleReject} disabled={actionLoading || !rejectionReason.trim()} className="w-full h-14 bg-red-600 hover:bg-red-700 text-lg font-semibold rounded-2xl">
                      {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><XCircle className="w-5 h-5 mr-2" />Confirm Rejection</>}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
