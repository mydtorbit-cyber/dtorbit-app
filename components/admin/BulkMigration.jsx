'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Upload, FileSpreadsheet, Users, Mail, CheckCircle, XCircle, 
  AlertTriangle, Loader2, Download, RefreshCw, Clock, Shield,
  UserPlus, Eye, EyeOff, Copy, Check
} from 'lucide-react';
import { toast } from 'sonner';

export default function BulkMigration({ getAuthHeaders }) {
  const [file, setFile] = useState(null);
  const [sendEmails, setSendEmails] = useState(true);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [showPasswords, setShowPasswords] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const response = await fetch('/api/admin/migration/stats', { headers: getAuthHeaders() });
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch migration stats');
    } finally {
      setLoadingStats(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        toast.error('Please select a CSV file');
        return;
      }
      setFile(selectedFile);
      setResults(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a CSV file first');
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      const formData = new FormData();
      formData.append('csvFile', file);
      formData.append('sendEmails', sendEmails.toString());

      const headers = getAuthHeaders();
      // Remove Content-Type for FormData
      delete headers['Content-Type'];

      const response = await fetch('/api/admin/bulk-import', {
        method: 'POST',
        headers,
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        setResults(data.results);
        toast.success(data.message || 'Migration completed!');
        fetchStats(); // Refresh stats
      } else {
        toast.error(data.error || 'Migration failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, email) => {
    navigator.clipboard.writeText(text);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
    toast.success('Copied to clipboard');
  };

  const downloadSampleCSV = () => {
    const csv = `id,full_name,email,phone,telegram_id,status
1,John Doe,john@example.com,+919876543210,@johndoe,approved
2,Jane Smith,jane@example.com,+919876543211,@janesmith,approved`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_migration.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10">
            <UserPlus className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white">Bulk User Migration</h2>
            <p className="text-xs text-slate-500">Import users from CSV with email notifications</p>
          </div>
        </div>
        <Button onClick={fetchStats} variant="outline" size="sm" className="border-slate-700">
          <RefreshCw className={`w-4 h-4 mr-2 ${loadingStats ? 'animate-spin' : ''}`} />
          Refresh Stats
        </Button>
      </div>

      {/* Migration Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-xl">
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total Migrated</p>
                  <p className="text-xl font-bold text-white">{stats.totalMigrated || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/10 rounded-xl">
                  <Clock className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Pending Change</p>
                  <p className="text-xl font-bold text-yellow-400">{stats.pendingPasswordChange || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-xl">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Completed</p>
                  <p className="text-xl font-bold text-green-400">{stats.completedMigration || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-xl">
                  <Mail className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Email Sent</p>
                  <p className="text-xl font-bold text-purple-400">{stats.byStatus?.email_sent || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Upload Section */}
      <Card className="bg-[#0f1419] border-slate-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload CSV File
          </CardTitle>
          <CardDescription>
            Import users from a CSV file. Only users with "approved" status will be imported.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* File Upload Area */}
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              file ? 'border-green-500/50 bg-green-500/5' : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            
            {file ? (
              <div className="space-y-2">
                <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mx-auto">
                  <FileSpreadsheet className="w-8 h-8 text-green-400" />
                </div>
                <p className="text-white font-medium">{file.name}</p>
                <p className="text-sm text-slate-500">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
                <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                  Ready to import
                </Badge>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto">
                  <Upload className="w-8 h-8 text-slate-500" />
                </div>
                <p className="text-slate-300 font-medium">Click to upload CSV file</p>
                <p className="text-sm text-slate-500">
                  or drag and drop
                </p>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-4 bg-slate-800/30 rounded-xl">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-purple-400" />
              <div>
                <Label className="text-white font-medium">Send Welcome Emails</Label>
                <p className="text-xs text-slate-500">Users will receive their temporary password via email</p>
              </div>
            </div>
            <Switch
              checked={sendEmails}
              onCheckedChange={setSendEmails}
            />
          </div>

          {/* Warning if emails disabled */}
          {!sendEmails && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-yellow-400 font-medium text-sm">Emails Disabled</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Temporary passwords will be shown in the results. Make sure to share them securely with users.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleUpload}
              disabled={!file || loading}
              className="flex-1 h-12 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5 mr-2" />
                  Start Import
                </>
              )}
            </Button>
            
            <Button
              onClick={downloadSampleCSV}
              variant="outline"
              className="border-slate-700 text-slate-300"
            >
              <Download className="w-4 h-4 mr-2" />
              Sample CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {results && (
        <Card className="bg-[#0f1419] border-slate-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                Import Results
              </CardTitle>
              {results.users?.length > 0 && !sendEmails && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="text-slate-400"
                >
                  {showPasswords ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                  {showPasswords ? 'Hide' : 'Show'} Passwords
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-800/30 rounded-xl text-center">
                <p className="text-2xl font-bold text-white">{results.total}</p>
                <p className="text-xs text-slate-500">Total Processed</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-xl text-center">
                <p className="text-2xl font-bold text-green-400">{results.created}</p>
                <p className="text-xs text-slate-500">Users Created</p>
              </div>
              <div className="p-3 bg-yellow-500/10 rounded-xl text-center">
                <p className="text-2xl font-bold text-yellow-400">{results.skipped}</p>
                <p className="text-xs text-slate-500">Skipped</p>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-xl text-center">
                <p className="text-2xl font-bold text-purple-400">{results.emailsSent}</p>
                <p className="text-xs text-slate-500">Emails Sent</p>
              </div>
            </div>

            {/* Created Users List */}
            {results.users?.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-slate-400 font-medium">Created Users:</p>
                <div className="max-h-[300px] overflow-y-auto space-y-2">
                  {results.users.map((user, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                          <Users className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="text-sm text-white font-medium">{user.email}</p>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-xs font-mono">
                              {user.referralCode}
                            </Badge>
                            {user.fullName && (
                              <span className="text-xs text-slate-500">{user.fullName}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {!sendEmails && user.tempPassword !== '[SENT VIA EMAIL]' && (
                          <div className="flex items-center gap-2">
                            <code className={`text-xs font-mono px-2 py-1 bg-slate-700 rounded ${
                              showPasswords ? 'text-yellow-400' : 'text-slate-500'
                            }`}>
                              {showPasswords ? user.tempPassword : '••••••••••'}
                            </code>
                            {showPasswords && (
                              <button
                                onClick={() => copyToClipboard(user.tempPassword, user.email)}
                                className="p-1.5 bg-slate-700 rounded hover:bg-slate-600 transition-colors"
                              >
                                {copiedEmail === user.email ? (
                                  <Check className="w-3.5 h-3.5 text-green-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </button>
                            )}
                          </div>
                        )}
                        {sendEmails && (
                          <Badge className="bg-green-500/10 text-green-400 border-green-500/20 text-xs">
                            <Mail className="w-3 h-3 mr-1" />
                            Email Sent
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Errors */}
            {results.errors?.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-red-400 font-medium">Errors ({results.errors.length}):</p>
                <div className="max-h-[200px] overflow-y-auto space-y-1">
                  {results.errors.map((error, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-red-500/5 border border-red-500/20 rounded-lg">
                      <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-300">{error}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* CSV Format Info */}
      <Card className="bg-slate-900/30 border-slate-800/50">
        <CardHeader>
          <CardTitle className="text-white text-base flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-slate-400" />
            CSV Format Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-sm text-slate-400">Required columns:</p>
            <div className="flex flex-wrap gap-2">
              {['email', 'full_name', 'status'].map((col) => (
                <Badge key={col} className="bg-slate-800 text-slate-300 font-mono">
                  {col}
                </Badge>
              ))}
            </div>
            <p className="text-sm text-slate-400">Optional columns:</p>
            <div className="flex flex-wrap gap-2">
              {['phone', 'telegram_id'].map((col) => (
                <Badge key={col} variant="outline" className="border-slate-700 text-slate-400 font-mono">
                  {col}
                </Badge>
              ))}
            </div>
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl mt-4">
              <p className="text-xs text-blue-300">
                <strong>Note:</strong> Only rows with <code className="bg-blue-500/20 px-1 rounded">status=approved</code> will be imported. 
                Users with existing email addresses will be skipped.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
