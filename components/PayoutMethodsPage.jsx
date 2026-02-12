'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CreditCard, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function PayoutMethodsPage() {
  const [payoutMethods, setPayoutMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [methodType, setMethodType] = useState('bank');

  useEffect(() => {
    fetchPayoutMethods();
  }, []);

  const fetchPayoutMethods = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/payout-methods', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPayoutMethods(data.payoutMethods);
      }
    } catch (error) {
      toast.error('Failed to load payout methods');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this payout method?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/payout-methods/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        toast.success('Payout method deleted');
        fetchPayoutMethods();
      } else {
        toast.error('Failed to delete payout method');
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Payout Methods</h1>
          <p className="text-slate-400 mt-1">Manage your bank accounts and UPI IDs</p>
        </div>
        <Button
          onClick={() => setShowAddDialog(true)}
          className="bg-gradient-to-r from-cyan-500 to-blue-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Method
        </Button>
      </div>

      {loading ? (
        <div className="text-white">Loading payout methods...</div>
      ) : payoutMethods.length === 0 ? (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="py-12 text-center">
            <CreditCard className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No payout methods added yet</p>
            <p className="text-sm text-slate-500 mt-2">Add a bank account or UPI ID to receive payments</p>
            <Button
              onClick={() => setShowAddDialog(true)}
              className="mt-4 bg-gradient-to-r from-cyan-500 to-blue-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Method
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {payoutMethods.map((method) => (
            <Card key={method._id} className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white text-lg">
                    {method.type === 'bank' ? 'Bank Account' : 'UPI ID'}
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(method._id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {method.type === 'bank' ? (
                  <div className="space-y-2 text-sm">
                    <div>
                      <p className="text-slate-400">Account Holder</p>
                      <p className="text-white font-semibold">{method.bankDetails.accountName}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Account Number</p>
                      <p className="text-white font-mono">{method.bankDetails.accountNumber}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-slate-400">IFSC Code</p>
                        <p className="text-white">{method.bankDetails.ifscCode}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Bank</p>
                        <p className="text-white">{method.bankDetails.bankName}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div>
                      <p className="text-slate-400">UPI ID</p>
                      <p className="text-white font-semibold">{method.upiDetails.upiId}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Name</p>
                      <p className="text-white">{method.upiDetails.name}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showAddDialog && (
        <AddPayoutMethodDialog
          onClose={() => setShowAddDialog(false)}
          onSuccess={() => {
            setShowAddDialog(false);
            fetchPayoutMethods();
          }}
        />
      )}
    </div>
  );
}

function AddPayoutMethodDialog({ onClose, onSuccess }) {
  const [type, setType] = useState('bank');
  const [loading, setLoading] = useState(false);
  
  // Bank details
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  
  // UPI details
  const [upiId, setUpiId] = useState('');
  const [upiName, setUpiName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const body = {
        type,
        isDefault: false
      };

      if (type === 'bank') {
        body.bankDetails = {
          accountName,
          accountNumber,
          ifscCode: ifscCode.toUpperCase(),
          bankName
        };
      } else {
        body.upiDetails = {
          upiId,
          name: upiName
        };
      }

      const response = await fetch('/api/payout-methods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      if (response.ok) {
        toast.success('Payout method added successfully');
        onSuccess();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to add payout method');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white">
        <DialogHeader>
          <DialogTitle>Add Payout Method</DialogTitle>
          <DialogDescription className="text-slate-400">
            Add a bank account or UPI ID to receive payments
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selection */}
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={() => setType('bank')}
              variant={type === 'bank' ? 'default' : 'outline'}
              className={type === 'bank' ? 'bg-cyan-500' : 'border-slate-700'}
            >
              Bank Account
            </Button>
            <Button
              type="button"
              onClick={() => setType('upi')}
              variant={type === 'upi' ? 'default' : 'outline'}
              className={type === 'upi' ? 'bg-cyan-500' : 'border-slate-700'}
            >
              UPI ID
            </Button>
          </div>

          {type === 'bank' ? (
            <div className="space-y-3">
              <div>
                <Label className="text-slate-300">Account Holder Name *</Label>
                <Input
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">Account Number *</Label>
                <Input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-300">IFSC Code *</Label>
                  <Input
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    required
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label className="text-slate-300">Bank Name *</Label>
                  <Input
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <Label className="text-slate-300">UPI ID *</Label>
                <Input
                  placeholder="yourname@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">Name *</Label>
                <Input
                  value={upiName}
                  onChange={(e) => setUpiName(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} className="border-slate-700">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-blue-500"
            >
              {loading ? 'Adding...' : 'Add Method'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}