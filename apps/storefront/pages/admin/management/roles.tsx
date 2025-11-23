import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '@/components/ManagementLayout';
import axios from 'axios';

interface Permission {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  category: string;
  resource: string;
  action: string;
}

interface Role {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
  level: number;
  permissions: Permission[];
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionMatrix, setShowPermissionMatrix] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Form states
  const [roleName, setRoleName] = useState('');
  const [roleDisplayName, setRoleDisplayName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [roleLevel, setRoleLevel] = useState(99);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [isEditMode, setIsEditMode] = useState(false);

  const API_URL = 'http://localhost:4000';

  useEffect(() => {
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) {
      localStorage.setItem('token', 'dev-token-' + Date.now());
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [rolesRes, permissionsRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/roles`, config),
        axios.get(`${API_URL}/roles/permissions/all`, config),
        axios.get(`${API_URL}/roles/statistics`, config),
      ]);

      setRoles(rolesRes.data);
      setPermissions(permissionsRes.data);
      setStatistics(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createRole = async () => {
    if (!roleName || !roleDisplayName) {
      alert('Please fill in required fields: Machine Name and Display Name');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      if (isEditMode && selectedRole) {
        // Update existing role
        console.log('Updating role:', {
          id: selectedRole.id,
          displayName: roleDisplayName,
          description: roleDescription,
          level: roleLevel,
          permissionIds: selectedPermissions,
        });

        await axios.put(`${API_URL}/roles/${selectedRole.id}`, {
          displayName: roleDisplayName,
          description: roleDescription,
          level: roleLevel,
        }, { headers: { Authorization: `Bearer ${token}` } });

        // Update permissions
        await axios.post(`${API_URL}/roles/${selectedRole.id}/permissions`, {
          permissionIds: selectedPermissions,
        }, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        // Create new role
        console.log('Creating role:', {
          name: roleName,
          displayName: roleDisplayName,
          description: roleDescription,
          level: roleLevel,
          permissionIds: selectedPermissions,
        });

        await axios.post(`${API_URL}/roles`, {
          name: roleName,
          displayName: roleDisplayName,
          description: roleDescription,
          level: roleLevel,
          permissionIds: selectedPermissions,
        }, { headers: { Authorization: `Bearer ${token}` } });
      }
      
      setShowRoleModal(false);
      resetRoleForm();
      fetchData();
      alert(isEditMode ? 'Role updated successfully!' : 'Role created successfully!');
    } catch (error: any) {
      console.error('Failed to save role:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.message);
      
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error
        || error.message 
        || 'Failed to save role. Please check console for details.';
      
      alert(`Error: ${errorMessage}`);
    }
  };

  const updateRolePermissions = async (roleId: string, permissionIds: string[]) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/roles/${roleId}/permissions`, {
        permissionIds,
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      fetchData();
    } catch (error) {
      console.error('Failed to update role permissions:', error);
    }
  };

  const deleteRole = async (roleId: string) => {
    if (!confirm('Are you sure you want to delete this role?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/roles/${roleId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchData();
    } catch (error) {
      console.error('Failed to delete role:', error);
      alert('Cannot delete this role. It may be a system role or assigned to users.');
    }
  };

  const toggleRoleActive = async (roleId: string, isActive: boolean) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/roles/${roleId}`, {
        isActive: !isActive,
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      fetchData();
    } catch (error) {
      console.error('Failed to toggle role:', error);
    }
  };

  const initializeDefaults = async () => {
    if (!confirm('Initialize default roles and permissions? This is safe to run multiple times.')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/roles/initialize`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Default roles and permissions initialized!');
      fetchData();
    } catch (error) {
      console.error('Failed to initialize:', error);
    }
  };

  const resetRoleForm = () => {
    setRoleName('');
    setRoleDisplayName('');
    setRoleDescription('');
    setRoleLevel(99);
    setSelectedPermissions([]);
    setIsEditMode(false);
    setSelectedRole(null);
  };

  const openEditRoleModal = (role: Role) => {
    setSelectedRole(role);
    setRoleName(role.name);
    setRoleDisplayName(role.displayName);
    setRoleDescription(role.description || '');
    setRoleLevel(role.level);
    setSelectedPermissions(role.permissions.map(p => p.id));
    setIsEditMode(true);
    setShowRoleModal(true);
  };

  const selectAllInCategory = (category: string) => {
    const categoryPerms = permissions.filter(p => p.category === category);
    const categoryPermIds = categoryPerms.map(p => p.id);
    const allSelected = categoryPermIds.every(id => selectedPermissions.includes(id));
    
    if (allSelected) {
      // Deselect all in category
      setSelectedPermissions(selectedPermissions.filter(id => !categoryPermIds.includes(id)));
    } else {
      // Select all in category
      const newSelections = [...new Set([...selectedPermissions, ...categoryPermIds])];
      setSelectedPermissions(newSelections);
    }
  };

  const selectAllPermissions = () => {
    if (selectedPermissions.length === permissions.length) {
      setSelectedPermissions([]);
    } else {
      setSelectedPermissions(permissions.map(p => p.id));
    }
  };

  const filteredPermissions = permissions.filter(perm => {
    const matchesSearch = searchTerm === '' || 
      perm.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      perm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      perm.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || perm.category === filterCategory;
    
    return matchesSearch && matchesCategory;
  });

  const groupPermissionsByCategory = () => {
    const grouped: { [key: string]: Permission[] } = {};
    permissions.forEach(perm => {
      if (!grouped[perm.category]) grouped[perm.category] = [];
      grouped[perm.category].push(perm);
    });
    return grouped;
  };

  const getRoleLevelBadge = (level: number) => {
    if (level === 0) return 'bg-red-100 text-red-800';
    if (level <= 10) return 'bg-orange-100 text-orange-800';
    if (level <= 50) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </ManagementLayout>
    );
  }

  return (
    <ManagementLayout>
      <Head><title>Roles & Permissions - Management</title></Head>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Roles & Permissions Control</h1>
            <p className="text-gray-600 mt-1">Advanced RBAC system management</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={initializeDefaults}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Initialize
            </button>
            <button 
              onClick={() => setShowRoleModal(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Role
            </button>
          </div>
        </div>

        {/* Command Center - NO STAT CARDS */}
        <div className="mb-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white bg-opacity-20 backdrop-blur-sm px-4 py-1.5 rounded-full flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-white text-sm font-bold">RBAC SYSTEM</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Main Panel - Total Roles Display */}
              <div className="md:col-span-4">
                <div className="bg-white rounded-xl shadow-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <div>
                      <p className="text-gray-600 text-sm">Total Roles</p>
                      <p className="text-4xl font-black text-gray-900">{statistics?.totalRoles || 0}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <div className="flex-1 bg-green-100 rounded-lg p-2 text-center">
                      <p className="text-xs text-green-600 font-semibold">Active</p>
                      <p className="text-lg font-bold text-green-800">{statistics?.activeRoles || 0}</p>
                    </div>
                    <div className="flex-1 bg-purple-100 rounded-lg p-2 text-center">
                      <p className="text-xs text-purple-600 font-semibold">System</p>
                      <p className="text-lg font-bold text-purple-800">{statistics?.systemRoles || 0}</p>
                    </div>
                    <div className="flex-1 bg-blue-100 rounded-lg p-2 text-center">
                      <p className="text-xs text-blue-600 font-semibold">Custom</p>
                      <p className="text-lg font-bold text-blue-800">{statistics?.customRoles || 0}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Permissions Count */}
              <div className="md:col-span-4">
                <div className="bg-white rounded-xl shadow-xl p-6 h-full flex flex-col justify-center">
                  <div className="flex items-center gap-3">
                    <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <div>
                      <p className="text-gray-600 text-sm">Permissions Defined</p>
                      <p className="text-4xl font-black text-gray-900">{permissions.length}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Across 10 categories</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="md:col-span-4">
                <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-xl p-6 h-full flex flex-col justify-center">
                  <p className="text-white font-bold mb-3">Quick Actions</p>
                  <div className="space-y-2">
                    <button 
                      onClick={() => {
                        if (roles.length > 0) {
                          setSelectedRole(roles[0]);
                          setSelectedPermissions(roles[0].permissions.map(p => p.id));
                        }
                        setShowPermissionMatrix(true);
                      }}
                      className="w-full bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-900 py-2 px-4 rounded-lg font-semibold text-sm flex items-center justify-between transition"
                    >
                      <span>Permissions Matrix</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Roles List */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Active Roles</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">{roles.length} roles</span>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {roles.map((role) => (
              <div key={role.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900">{role.displayName}</h3>
                      <span className={`px-2 py-1 text-xs font-bold rounded ${getRoleLevelBadge(role.level)}`}>
                        Level {role.level}
                      </span>
                      {role.isSystem && (
                        <span className="px-2 py-1 text-xs font-bold rounded bg-red-100 text-red-800">
                          SYSTEM
                        </span>
                      )}
                      {!role.isActive && (
                        <span className="px-2 py-1 text-xs font-bold rounded bg-gray-100 text-gray-600">
                          INACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{role.description || 'No description'}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <span className="font-semibold text-gray-900">{role.permissions.length}</span>
                        <span className="text-gray-600">permissions</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        <span className="text-gray-600">Machine name:</span>
                        <code className="text-xs bg-gray-100 px-2 py-0.5 rounded">{role.name}</code>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => openEditRoleModal(role)}
                      disabled={role.isSystem}
                      className={`px-3 py-1.5 rounded-lg font-semibold text-sm ${
                        role.isSystem
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      }`}
                    >
                      Edit Role
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRole(role);
                        setSelectedPermissions(role.permissions.map(p => p.id));
                        setShowPermissionMatrix(true);
                      }}
                      className="px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 font-semibold text-sm"
                    >
                      Permissions
                    </button>
                    <button
                      onClick={() => toggleRoleActive(role.id, role.isActive)}
                      disabled={role.isSystem}
                      className={`px-3 py-1.5 rounded-lg font-semibold text-sm ${
                        role.isSystem 
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : role.isActive
                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {role.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => deleteRole(role.id)}
                      disabled={role.isSystem}
                      className={`px-3 py-1.5 rounded-lg font-semibold text-sm ${
                        role.isSystem
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Create/Edit Role Modal */}
        {showRoleModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white sticky top-0 z-10">
                <h2 className="text-2xl font-bold">{isEditMode ? 'Edit Role' : 'Create New Role'}</h2>
                <p className="text-indigo-100 text-sm mt-1">
                  {isEditMode ? `Editing: ${selectedRole?.displayName}` : 'Define a custom role with specific permissions'}
                </p>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Basic Info Section */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Basic Information
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Machine Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={roleName}
                        onChange={(e) => setRoleName(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
                        placeholder="content_manager"
                        disabled={isEditMode}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {isEditMode ? 'Cannot be changed after creation' : 'Lowercase, use underscores'}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Display Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={roleDisplayName}
                        onChange={(e) => setRoleDisplayName(e.target.value)}
                        placeholder="Content Manager"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">Human-readable name</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                    <textarea
                      value={roleDescription}
                      onChange={(e) => setRoleDescription(e.target.value)}
                      placeholder="Manages content and media assets"
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Hierarchy Level
                      <span className="ml-2 text-xs font-normal text-gray-500">(Lower = higher authority)</span>
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        value={roleLevel}
                        onChange={(e) => setRoleLevel(parseInt(e.target.value))}
                        min={1}
                        max={999}
                        className="flex-1"
                      />
                      <input
                        type="number"
                        value={roleLevel}
                        onChange={(e) => setRoleLevel(parseInt(e.target.value))}
                        min={1}
                        max={999}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-bold rounded ${getRoleLevelBadge(roleLevel)}`}>
                        Level {roleLevel}
                      </span>
                      <span className="text-xs text-gray-600">
                        {roleLevel <= 10 ? '(High Authority)' : roleLevel <= 50 ? '(Medium Authority)' : '(Standard Authority)'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Permissions Section */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      Permissions ({selectedPermissions.length} selected)
                    </h3>
                    <button
                      onClick={selectAllPermissions}
                      className="px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-semibold"
                    >
                      {selectedPermissions.length === permissions.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                  
                  <div className="border border-purple-200 rounded-lg bg-white max-h-96 overflow-y-auto">
                    {Object.entries(groupPermissionsByCategory()).map(([category, perms]) => {
                      const categoryPermIds = perms.map(p => p.id);
                      const allSelected = categoryPermIds.every(id => selectedPermissions.includes(id));
                      const someSelected = categoryPermIds.some(id => selectedPermissions.includes(id));
                      
                      return (
                        <div key={category} className="border-b border-gray-200 last:border-0">
                          <div 
                            className="bg-gradient-to-r from-purple-100 to-pink-100 px-4 py-3 flex items-center justify-between cursor-pointer hover:from-purple-200 hover:to-pink-200 transition"
                            onClick={() => selectAllInCategory(category)}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={allSelected}
                                onChange={() => selectAllInCategory(category)}
                                className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                                onClick={(e) => e.stopPropagation()}
                              />
                              <span className="text-sm font-bold text-gray-900">
                                {category.replace(/_/g, ' ').toUpperCase()}
                              </span>
                              <span className="text-xs text-gray-600">
                                ({categoryPermIds.filter(id => selectedPermissions.includes(id)).length}/{perms.length})
                              </span>
                            </div>
                            <svg className={`w-4 h-4 transition-transform ${someSelected ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                          
                          <div className="p-3 space-y-1">
                            {perms.map((perm) => (
                              <label
                                key={perm.id}
                                className="flex items-start gap-3 hover:bg-purple-50 p-2 rounded-lg cursor-pointer transition"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedPermissions.includes(perm.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedPermissions([...selectedPermissions, perm.id]);
                                    } else {
                                      setSelectedPermissions(selectedPermissions.filter(id => id !== perm.id));
                                    }
                                  }}
                                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 mt-0.5"
                                />
                                <div className="flex-1">
                                  <p className="text-sm font-semibold text-gray-900">{perm.displayName}</p>
                                  <p className="text-xs text-gray-500">{perm.name}</p>
                                  {perm.description && (
                                    <p className="text-xs text-gray-400 mt-0.5">{perm.description}</p>
                                  )}
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t sticky bottom-0">
                <div className="text-sm">
                  <span className="text-gray-600">Selected: </span>
                  <span className="font-bold text-purple-600">{selectedPermissions.length}</span>
                  <span className="text-gray-600"> / {permissions.length} permissions</span>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowRoleModal(false);
                      resetRoleForm();
                    }}
                    className="px-4 py-2 text-gray-700 hover:text-gray-900 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={createRole}
                    disabled={!roleName || !roleDisplayName}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {isEditMode ? 'Update Role' : 'Create Role'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Permissions Matrix Modal */}
        {showPermissionMatrix && selectedRole && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-500 p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold">Advanced Permissions Matrix</h2>
                    <p className="text-purple-100 text-sm mt-1">
                      Editing: <span className="font-bold">{selectedRole.displayName}</span>
                    </p>
                  </div>
                  <button
                    onClick={selectAllPermissions}
                    className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg font-semibold text-sm backdrop-blur-sm transition"
                  >
                    {selectedPermissions.length === permissions.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>

                {/* Search and Filter */}
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search permissions..."
                      className="w-full px-4 py-2 pl-10 bg-white bg-opacity-20 backdrop-blur-sm border border-white border-opacity-30 rounded-lg text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                    />
                    <svg className="w-5 h-5 absolute left-3 top-2.5 text-purple-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm border border-white border-opacity-30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
                  >
                    <option value="all" className="text-gray-900">All Categories</option>
                    {Array.from(new Set(permissions.map(p => p.category))).map(cat => (
                      <option key={cat} value={cat} className="text-gray-900">
                        {cat.replace(/_/g, ' ').toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6">
                {Object.entries(groupPermissionsByCategory()).map(([category, perms]) => {
                  const filteredPerms = perms.filter(p => filteredPermissions.includes(p));
                  if (filteredPerms.length === 0) return null;

                  const categoryPermIds = filteredPerms.map(p => p.id);
                  const allSelected = categoryPermIds.every(id => selectedPermissions.includes(id));
                  const someSelected = categoryPermIds.some(id => selectedPermissions.includes(id));
                  const selectedCount = categoryPermIds.filter(id => selectedPermissions.includes(id)).length;
                  
                  return (
                    <div key={category} className="mb-6 pb-6 border-b border-gray-200 last:border-0">
                      <div 
                        className="flex items-center justify-between mb-4 cursor-pointer group"
                        onClick={() => selectAllInCategory(category)}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={() => selectAllInCategory(category)}
                            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 group-hover:text-purple-600 transition">
                            <div className={`w-3 h-3 rounded-full ${someSelected ? 'bg-purple-600' : 'bg-gray-400'}`}></div>
                            {category.replace(/_/g, ' ').toUpperCase()}
                          </h3>
                          <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                            allSelected 
                              ? 'bg-purple-100 text-purple-800' 
                              : someSelected 
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-600'
                          }`}>
                            {selectedCount}/{filteredPerms.length}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            selectAllInCategory(category);
                          }}
                          className="px-3 py-1 text-xs font-semibold text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        >
                          {allSelected ? 'Deselect All' : 'Select All'}
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredPerms.map((perm) => (
                          <label
                            key={perm.id}
                            className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer border-2 transition-all ${
                              selectedPermissions.includes(perm.id)
                                ? 'bg-purple-50 border-purple-300 shadow-md'
                                : 'bg-white border-gray-200 hover:border-purple-200 hover:bg-purple-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={selectedPermissions.includes(perm.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedPermissions([...selectedPermissions, perm.id]);
                                } else {
                                  setSelectedPermissions(selectedPermissions.filter(id => id !== perm.id));
                                }
                              }}
                              className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-gray-900 truncate">{perm.displayName}</p>
                              <p className="text-xs text-purple-600 font-mono mt-0.5">{perm.name}</p>
                              {perm.description && (
                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{perm.description}</p>
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {filteredPermissions.length === 0 && (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-gray-500 font-semibold">No permissions found</p>
                    <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filter</p>
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-r from-gray-50 to-purple-50 px-6 py-4 flex justify-between items-center border-t border-gray-200">
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-sm text-gray-600">Selected: </span>
                    <span className="font-bold text-2xl text-purple-600">{selectedPermissions.length}</span>
                    <span className="text-sm text-gray-600"> / {permissions.length}</span>
                  </div>
                  {searchTerm && (
                    <div className="px-3 py-1 bg-purple-100 rounded-full text-xs font-semibold text-purple-700">
                      Filtered: {filteredPermissions.length} results
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowPermissionMatrix(false);
                      setSelectedRole(null);
                      setSelectedPermissions([]);
                      setSearchTerm('');
                      setFilterCategory('all');
                    }}
                    className="px-4 py-2 text-gray-700 hover:text-gray-900 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      updateRolePermissions(selectedRole.id, selectedPermissions);
                      setShowPermissionMatrix(false);
                      setSelectedRole(null);
                      setSelectedPermissions([]);
                      setSearchTerm('');
                      setFilterCategory('all');
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 font-semibold shadow-lg flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ManagementLayout>
  );
}
