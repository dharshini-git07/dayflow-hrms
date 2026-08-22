import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Layout from '../components/common/Layout';
import Modal from '../components/common/Modal';
import {
  Users,
  Search,
  Mail,
  Shield,
  Building,
  Calendar,
  AlertCircle,
  UserPlus,
  Eye,
  CheckCircle2,
  DollarSign,
  Briefcase,
  Clock,
  Edit3,
  Save,
  Phone,
  MapPin,
  FileText
} from 'lucide-react';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // View & HR Edit Modal State
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [isEditingHR, setIsEditingHR] = useState(false);
  const [isEditingPayrollHR, setIsEditingPayrollHR] = useState(false);

  const [hrEditForm, setHrEditForm] = useState({
    phone: '',
    address: '',
    department: '',
    designation: ''
  });

  const [payrollForm, setPayrollForm] = useState({
    basicSalary: 25000,
    allowances: 12500,
    deductions: 3200
  });

  // Create Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newCredentials, setNewCredentials] = useState(null);

  const [createFormData, setCreateFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    employeeCode: '',
    password: ''
  });

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.employees.getAll();
      if (res.success) {
        setEmployees(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load employee directory');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const handleOpenViewModal = async (empId) => {
    setDetailLoading(true);
    setIsEditingHR(false);
    setIsEditingPayrollHR(false);
    setViewModalOpen(true);
    try {
      const res = await api.employees.getById(empId);
      if (res.success) {
        const emp = res.data;
        setSelectedEmployee(emp);
        setHrEditForm({
          phone: emp.phone || '',
          address: emp.address || '',
          department: emp.department || '',
          designation: emp.designation || ''
        });

        const pay = emp.payrolls?.[0];
        setPayrollForm({
          basicSalary: pay ? Number(pay.basicSalary) : 25000,
          allowances: pay ? Number(pay.allowances) : 12500,
          deductions: pay ? Number(pay.deductions) : 3200
        });
      }
    } catch (err) {
      alert(`Failed to load employee details: ${err.message}`);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSaveHREdit = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    try {
      const res = await api.employees.updateByHR(selectedEmployee.id, hrEditForm);
      if (res.success) {
        setMessage('Employee details updated successfully by HR!');
        setIsEditingHR(false);
        await handleOpenViewModal(selectedEmployee.id);
        await loadEmployees();
      }
    } catch (err) {
      alert(`Failed to update: ${err.message}`);
    }
  };

  const handleSavePayrollHR = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    try {
      const res = await api.employees.updatePayrollByHR(selectedEmployee.id, payrollForm);
      if (res.success) {
        setMessage('Employee compensation structure updated!');
        setIsEditingPayrollHR(false);
        await handleOpenViewModal(selectedEmployee.id);
        await loadEmployees();
      }
    } catch (err) {
      alert(`Failed to update payroll: ${err.message}`);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    setMessage(null);
    setError(null);

    try {
      const res = await api.employees.create(createFormData);
      if (res.success) {
        setNewCredentials(res.data.generatedCredentials);
        setMessage('Employee created successfully!');
        setCreateFormData({
          firstName: '',
          lastName: '',
          email: '',
          department: 'Engineering',
          designation: 'Software Engineer',
          employeeCode: '',
          password: ''
        });
        await loadEmployees();
      }
    } catch (err) {
      setError(err.message || 'Failed to create employee');
    } finally {
      setCreating(false);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const name = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    const code = (emp.employeeCode || '').toLowerCase();
    const dept = (emp.department || '').toLowerCase();
    const desig = (emp.designation || '').toLowerCase();
    const email = (emp.user?.email || '').toLowerCase();
    return name.includes(q) || code.includes(q) || dept.includes(q) || desig.includes(q) || email.includes(q);
  });

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Employees</h1>
            <p className="text-xs text-gray-500 mt-1">Manage and view your workforce directory</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search employees..."
                className="pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 w-full sm:w-64"
              />
            </div>

            <button
              onClick={() => { setNewCredentials(null); setCreateModalOpen(true); }}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Employee</span>
            </button>
          </div>
        </div>

        {/* Feedback Alerts */}
        {message && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Employee Directory Table */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Staff Members</h3>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
              {filteredEmployees.length} Total
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-gray-400">Loading employee records...</div>
          ) : filteredEmployees.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500">No employee records found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/50 text-gray-500 font-semibold text-[11px] uppercase">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Employee ID</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Designation</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Joining Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredEmployees.map((emp) => {
                    const fullName = `${emp.firstName} ${emp.lastName}`;
                    const joiningStr = emp.joiningDate ? new Date(emp.joiningDate).toISOString().split('T')[0] : 'N/A';
                    const role = emp.user?.role || 'EMPLOYEE';

                    return (
                      <tr
                        key={emp.id}
                        onClick={() => handleOpenViewModal(emp.id)}
                        className="hover:bg-gray-50/70 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                              {emp.firstName.charAt(0)}
                            </div>
                            <div>
                              <span className="font-semibold text-gray-900">{fullName}</span>
                              <p className="text-[11px] text-gray-500">{emp.user?.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-gray-600">{emp.employeeCode}</td>
                        <td className="py-3 px-4 text-gray-700">{emp.department}</td>
                        <td className="py-3 px-4 text-gray-700">{emp.designation}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                              role === 'HR'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {role}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-gray-500">{joiningStr}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleOpenViewModal(emp.id); }}
                            className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* HR View & Edit Profile Modal */}
      <Modal isOpen={viewModalOpen} onClose={() => setViewModalOpen(false)} title="Employee Inspection & HR Control">
        {detailLoading || !selectedEmployee ? (
          <div className="py-8 text-center text-xs text-gray-400">Loading full profile details...</div>
        ) : (
          <div className="space-y-5 text-xs max-h-[70vh] overflow-y-auto pr-1">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white font-bold text-base flex items-center justify-center shrink-0">
                  {selectedEmployee.firstName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-base font-bold text-gray-900">{selectedEmployee.firstName} {selectedEmployee.lastName}</h4>
                  <p className="text-xs text-indigo-600 font-semibold">{selectedEmployee.designation} • {selectedEmployee.department}</p>
                  <p className="text-[11px] text-gray-500 font-mono mt-0.5">ID: {selectedEmployee.employeeCode}</p>
                </div>
              </div>

              <button
                onClick={() => setIsEditingHR(!isEditingHR)}
                className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold flex items-center space-x-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditingHR ? 'Cancel Edit' : 'Edit Details'}</span>
              </button>
            </div>

            {/* HR Edit Form */}
            {isEditingHR ? (
              <form onSubmit={handleSaveHREdit} className="space-y-3.5 p-3.5 rounded-lg bg-gray-50 border border-gray-200">
                <div className="font-semibold text-gray-900 border-b border-gray-200 pb-2">HR Organizational Override:</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-gray-700 mb-1 block">Department</label>
                    <input
                      type="text"
                      value={hrEditForm.department}
                      onChange={(e) => setHrEditForm({ ...hrEditForm, department: e.target.value })}
                      required
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700 mb-1 block">Designation</label>
                    <input
                      type="text"
                      value={hrEditForm.designation}
                      onChange={(e) => setHrEditForm({ ...hrEditForm, designation: e.target.value })}
                      required
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700 mb-1 block">Phone</label>
                    <input
                      type="text"
                      value={hrEditForm.phone}
                      onChange={(e) => setHrEditForm({ ...hrEditForm, phone: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-gray-700 mb-1 block">Address</label>
                    <input
                      type="text"
                      value={hrEditForm.address}
                      onChange={(e) => setHrEditForm({ ...hrEditForm, address: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded text-gray-900"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button type="submit" className="px-3.5 py-1.5 bg-indigo-600 text-white font-semibold rounded">
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 text-[10px] flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                  <p className="font-semibold text-gray-900 truncate">{selectedEmployee.user?.email}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 text-[10px] flex items-center gap-1"><Calendar className="w-3 h-3" /> Joining Date</span>
                  <p className="font-semibold text-gray-900">
                    {selectedEmployee.joiningDate ? new Date(selectedEmployee.joiningDate).toISOString().split('T')[0] : 'N/A'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 text-[10px] flex items-center gap-1"><Shield className="w-3 h-3" /> Role</span>
                  <p className="font-semibold text-indigo-600">{selectedEmployee.user?.role}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-1">
                  <span className="text-gray-500 text-[10px] flex items-center gap-1"><Clock className="w-3 h-3" /> Attendance</span>
                  <p className="font-semibold text-emerald-600">
                    {selectedEmployee.attendanceSummary?.presentCount || 0} / {selectedEmployee.attendanceSummary?.totalRecords || 0} Present
                  </p>
                </div>
              </div>
            )}

            {/* Compensation & HR Payroll Edit */}
            <div className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-100 space-y-3">
              <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                <span className="font-bold text-gray-900 flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Salary Structure (HR Authorized)</span>
                <button
                  onClick={() => setIsEditingPayrollHR(!isEditingPayrollHR)}
                  className="text-[10px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200 hover:bg-indigo-50"
                >
                  {isEditingPayrollHR ? 'Cancel' : 'Modify Salary'}
                </button>
              </div>

              {isEditingPayrollHR ? (
                <form onSubmit={handleSavePayrollHR} className="space-y-3 font-mono">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="font-sans text-[10px] text-gray-500 mb-1 block">Basic Salary (₹)</label>
                      <input
                        type="number"
                        value={payrollForm.basicSalary}
                        onChange={(e) => setPayrollForm({ ...payrollForm, basicSalary: e.target.value })}
                        required
                        className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="font-sans text-[10px] text-gray-500 mb-1 block">Allowances (₹)</label>
                      <input
                        type="number"
                        value={payrollForm.allowances}
                        onChange={(e) => setPayrollForm({ ...payrollForm, allowances: e.target.value })}
                        required
                        className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="font-sans text-[10px] text-gray-500 mb-1 block">Deductions (₹)</label>
                      <input
                        type="number"
                        value={payrollForm.deductions}
                        onChange={(e) => setPayrollForm({ ...payrollForm, deductions: e.target.value })}
                        required
                        className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-gray-900"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-1 font-sans">
                    <button type="submit" className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded">
                      Save Salary Structure
                    </button>
                  </div>
                </form>
              ) : (
                selectedEmployee.payrolls && selectedEmployee.payrolls.length > 0 ? (
                  (() => {
                    const pay = selectedEmployee.payrolls[0];
                    const basic = Number(pay.basicSalary) || 25000;
                    const hra = basic * 0.5;
                    const allowances = Number(pay.allowances) || 12500;
                    const deductions = Number(pay.deductions) || 3200;
                    const net = Number(pay.netSalary) || (basic + hra + allowances - deductions);
                    return (
                      <div className="grid grid-cols-2 gap-2 text-gray-700 font-mono text-[11px]">
                        <div>Basic Salary: <strong className="text-gray-900">₹{basic.toLocaleString()}</strong></div>
                        <div>HRA (50%): <strong className="text-gray-900">₹{hra.toLocaleString()}</strong></div>
                        <div>Allowances: <strong className="text-gray-900">₹{allowances.toLocaleString()}</strong></div>
                        <div>Deductions (PF/Tax): <strong className="text-rose-600">₹{deductions.toLocaleString()}</strong></div>
                        <div className="col-span-2 pt-1 border-t border-indigo-100 font-bold text-emerald-700">
                          Net Monthly Compensation: ₹{net.toLocaleString()}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-gray-500 text-[11px]">Standard base wage active (Basic 50%, HRA 50%, PF 12%).</p>
                )
              )}
            </div>

            <div className="flex justify-end">
              <button onClick={() => setViewModalOpen(false)} className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs font-medium rounded-lg">
                Close View
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Onboard Employee Modal */}
      <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Onboard New Employee">
        {newCredentials ? (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-2">
              <div className="flex items-center space-x-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Employee Account Provisioned!</span>
              </div>
              <p className="text-gray-600">Share these initial credentials with the employee:</p>
              <div className="bg-white p-3 rounded border border-emerald-200 font-mono space-y-1 text-gray-900">
                <div>Email: <strong>{newCredentials.email}</strong></div>
                <div>Employee Code: <strong className="text-indigo-600">{newCredentials.employeeCode}</strong></div>
                <div>Initial Password: <strong className="text-emerald-700">{newCredentials.password}</strong></div>
              </div>
            </div>
            <div className="flex justify-end">
              <button onClick={() => { setNewCredentials(null); setCreateModalOpen(false); }} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg">
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-gray-700 mb-1 block">First Name</label>
                <input
                  type="text"
                  value={createFormData.firstName}
                  onChange={(e) => setCreateFormData({ ...createFormData, firstName: e.target.value })}
                  required
                  placeholder="Jane"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 mb-1 block">Last Name</label>
                <input
                  type="text"
                  value={createFormData.lastName}
                  onChange={(e) => setCreateFormData({ ...createFormData, lastName: e.target.value })}
                  required
                  placeholder="Smith"
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-gray-700 mb-1 block">Email Address</label>
              <input
                type="email"
                value={createFormData.email}
                onChange={(e) => setCreateFormData({ ...createFormData, email: e.target.value })}
                required
                placeholder="jane.smith@dayflow.com"
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-gray-700 mb-1 block">Department</label>
                <input
                  type="text"
                  value={createFormData.department}
                  onChange={(e) => setCreateFormData({ ...createFormData, department: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 mb-1 block">Designation</label>
                <input
                  type="text"
                  value={createFormData.designation}
                  onChange={(e) => setCreateFormData({ ...createFormData, designation: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setCreateModalOpen(false)} className="px-3.5 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium">
                Cancel
              </button>
              <button type="submit" disabled={creating} className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50">
                {creating ? 'Creating...' : 'Create Employee'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </Layout>
  );
}
