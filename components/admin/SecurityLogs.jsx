'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Shield, RefreshCw, Loader2, User, Settings, 
  ArrowDownCircle, ArrowUpCircle, Gift, Clock, Filter
} from 'lucide-react';
import { toast } from 'sonner';

export default function SecurityLogs({ getAuthHeaders }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all');

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      let url = '/api/admin/logs';
      if (actionFilter !== 'all') url += `?action=${actionFilter}`;
      
      const response = await fetch(url, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs || []);
      }
    } catch (error) {
      toast.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action) => {
    const icons = {
      'APPROVE_DEPOSIT': <ArrowDownCircle className="w-4 h-4 text-green-400" />,
      'REJECT_DEPOSIT': <ArrowDownCircle className="w-4 h-4 text-red-400" />,
      'APPROVE_WITHDRAWAL': <ArrowUpCircle className="w-4 h-4 text-green-400" />,
      'REJECT_WITHDRAWAL': <ArrowUpCircle className="w-4 h-4 text-red-400" />,
      'UPDATE_SETTINGS': <Settings className="w-4 h-4 text-blue-400" />,
      'USER_ACTION': <User className="w-4 h-4 text-purple-400" />,
      'REFERRAL_COMMISSION': <Gift className="w-4 h-4 text-yellow-400" />,
    };
    return icons[action] || <Shield className="w-4 h-4 text-slate-400" />;
  };

  const getActionBadge = (action) => {
    const configs = {
      'APPROVE_DEPOSIT': { color: 'bg-green-500/10 text-green-400 border-green-500/20', label: 'Deposit Approved' },
      'REJECT_DEPOSIT': { color: 'bg-red-500/10 text-red-400 border-red-500/20', label: 'Deposit Rejected' },
      'APPROVE_WITHDRAWAL': { color: 'bg-green-500/10 text-green-400 border-green-500/20', label: 'Withdrawal Approved' },
      'REJECT_WITHDRAWAL': { color: 'bg-red-500/10 text-red-400 border-red-500/20', label: 'Withdrawal Rejected' },
      'UPDATE_SETTINGS': { color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', label: 'Settings Updated' },
      'USER_ACTION': { color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', label: 'User Action' },
      'REFERRAL_COMMISSION': { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', label: 'Referral Commission' },
    };
    const config = configs[action] || { color: 'bg-slate-500/10 text-slate-400 border-slate-500/20', label: action };
    return <Badge className={`${config.color} border text-xs`}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Security & Activity Logs</h2>
          <p className="text-sm text-slate-500">Admin action audit trail</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-[200px] bg-slate-800/50 border-slate-700 text-white">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="APPROVE_DEPOSIT">Deposit Approvals</SelectItem>
            <SelectItem value="REJECT_DEPOSIT">Deposit Rejections</SelectItem>
            <SelectItem value="APPROVE_WITHDRAWAL">Withdrawal Approvals</SelectItem>
            <SelectItem value="REJECT_WITHDRAWAL">Withdrawal Rejections</SelectItem>
            <SelectItem value="UPDATE_SETTINGS">Settings Changes</SelectItem>
            <SelectItem value="USER_ACTION">User Actions</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={fetchLogs} variant="outline" className="border-slate-700">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Logs List */}
      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No logs found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log, index) => (
                <div
                  key={log._id || index}
                  className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-slate-900/50 rounded-lg">
                      {getActionIcon(log.action)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getActionBadge(log.action)}
                        <span className="text-xs text-slate-500">by</span>
                        <span className="text-sm text-white font-medium">
                          {log.adminId?.email || 'System'}
                        </span>
                      </div>
                      
                      {log.details && (
                        <div className="mt-2 p-2 bg-slate-900/50 rounded text-xs text-slate-400 font-mono max-h-20 overflow-auto">
                          {typeof log.details === 'object' 
                            ? JSON.stringify(log.details, null, 2).substring(0, 200) + '...'
                            : log.details}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(log.createdAt).toLocaleString('en-IN')}
                        </span>
                        {log.ipAddress && (
                          <span>IP: {log.ipAddress}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
