import React, { useState } from 'react';
import { Database, Download, KeyRound, RefreshCw, Save, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';

export function SettingsPage() {
  const { currentUser, changePassword } = useAuth();
  const {
    settings,
    storageInfo,
    updatePortalSettings,
    seedSampleData,
    resetAllPortalData,
    exportAllData,
    importBackupData,
  } = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const isAdmin = currentUser.role === 'admin';

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [orgForm, setOrgForm] = useState({
    organizationName: settings.organizationName || 'Sparsh Setu',
    academicYear: settings.academicYear || '2026–2027',
    supportEmail: settings.supportEmail || '',
    supportPhone: settings.supportPhone || '',
    address: settings.address || '',
    allowStudentRegistration: settings.allowStudentRegistration !== false,
    allowTeacherRegistration: settings.allowTeacherRegistration !== false,
  });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    try {
      await changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveOrg = (e) => {
    e.preventDefault();
    updatePortalSettings(orgForm);
    toast.success('Portal settings saved.');
  };

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sparsh-setu-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Backup JSON exported.');
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      importBackupData(json);
      toast.success('Portal data restored from backup.');
    } catch (err) {
      toast.error(err.message || 'Invalid backup file.');
    }
  };

  const handleReset = async () => {
    const ok = await confirm({
      title: 'Reset All Portal Data',
      message:
        'This will clear all students, teachers, classes, attendance, assignments, and announcements from browser localStorage, keeping only the default Admin account. Continue?',
      confirmLabel: 'Reset Data',
    });
    if (!ok) return;
    resetAllPortalData();
    toast.info('Portal data reset to clean empty state.');
  };

  const handleLoadSample = async () => {
    const ok = await confirm({
      title: 'Load Sample Sparsh Setu Data',
      message:
        'This will populate sample batches, teachers, students, attendance, assignments, and timetable slots in localStorage for evaluation. Continue?',
      confirmLabel: 'Load Sample Data',
      variant: 'info',
    });
    if (!ok) return;
    seedSampleData();
    toast.success('Sample NGO dataset loaded.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your security credentials{isAdmin ? ', organization details, and local database' : ''}
        </p>
      </div>

      {/* Change Password */}
      <div className="card-surface p-6">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-teal-600" />
          <h2 className="font-display text-lg font-bold text-navy-900">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordChange} className="mt-4 grid max-w-2xl gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Current Password</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Confirm New</label>
            <input
              type="password"
              required
              minLength={6}
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" className="btn-primary">
              Update Password
            </button>
          </div>
        </form>
      </div>

      {/* Admin Portal Configuration & LocalStorage Database Controls */}
      {isAdmin && (
        <>
          <div className="card-surface p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">
              NGO &amp; Registration Settings
            </h2>
            <form onSubmit={handleSaveOrg} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Organization Name</label>
                  <input
                    type="text"
                    required
                    value={orgForm.organizationName}
                    onChange={(e) =>
                      setOrgForm({ ...orgForm, organizationName: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Academic Session</label>
                  <input
                    type="text"
                    required
                    value={orgForm.academicYear}
                    onChange={(e) => setOrgForm({ ...orgForm, academicYear: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Support Email</label>
                  <input
                    type="email"
                    value={orgForm.supportEmail}
                    onChange={(e) => setOrgForm({ ...orgForm, supportEmail: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Support Phone</label>
                  <input
                    type="text"
                    value={orgForm.supportPhone}
                    onChange={(e) => setOrgForm({ ...orgForm, supportPhone: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={orgForm.allowStudentRegistration}
                    onChange={(e) =>
                      setOrgForm({ ...orgForm, allowStudentRegistration: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  Allow Student Self-Registration
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={orgForm.allowTeacherRegistration}
                    onChange={(e) =>
                      setOrgForm({ ...orgForm, allowTeacherRegistration: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  Allow Teacher Self-Registration (Requires Admin Approval)
                </label>
              </div>

              <div>
                <button type="submit" className="btn-primary">
                  <Save className="h-4 w-4" />
                  Save Organization Settings
                </button>
              </div>
            </form>
          </div>

          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Database className="h-5 w-5 text-teal-600" />
                <div>
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    LocalStorage Database Management
                  </h2>
                  <p className="text-xs text-slate-500">
                    Current browser storage footprint: <strong>{storageInfo.kb} KB</strong>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={handleExport} className="btn-secondary">
                <Download className="h-4 w-4" />
                Export JSON Backup
              </button>
              <label className="btn-secondary cursor-pointer">
                <Upload className="h-4 w-4" />
                Import Backup JSON
                <input type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
              </label>
              <button type="button" onClick={handleLoadSample} className="btn-teal">
                <RefreshCw className="h-4 w-4" />
                Load Sample NGO Data
              </button>
              <button type="button" onClick={handleReset} className="btn-danger">
                <Trash2 className="h-4 w-4" />
                Reset Portal Data
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
