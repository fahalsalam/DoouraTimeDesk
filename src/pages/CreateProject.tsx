import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Users,
  FolderPlus,
  Save,
  Edit,
  Briefcase,
  Calendar,
  DollarSign,
  FileText,
} from 'lucide-react';
import { useUsers } from '@/contexts/UsersContext';
import { Checkbox } from '@/components/ui/checkbox';

interface SubModule {
  id: string;
  name: string;
  description: string;
  estimatedHours: number | null;
  budget: number | null;
}

interface Module {
  id: string;
  name: string;
  description: string;
  estimatedHours: number | null;
  budget: number | null;
  subModules: SubModule[];
}

interface ProjectFormData {
  projectName: string;
  clientName: string;
  description: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'planning' | 'on-hold' | 'completed';
  budget: number | null;
  modules: Module[];
  teamMembers: number[];
}

export default function CreateProject({ onBack, onSave }: { onBack: () => void; onSave?: (data: ProjectFormData) => void }) {
  const { users } = useUsers();
  const [formData, setFormData] = useState<ProjectFormData>({
    projectName: '',
    clientName: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'planning',
    budget: null,
    modules: [],
    teamMembers: [],
  });
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [subModuleDialogOpen, setSubModuleDialogOpen] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [editingSubModule, setEditingSubModule] = useState<{ moduleId: string; subModule: SubModule } | null>(null);

  const [moduleFormData, setModuleFormData] = useState<Omit<Module, 'id' | 'subModules'>>({
    name: '',
    description: '',
    estimatedHours: null,
    budget: null,
  });

  const [subModuleFormData, setSubModuleFormData] = useState<Omit<SubModule, 'id'>>({
    name: '',
    description: '',
    estimatedHours: null,
    budget: null,
  });

  const toggleModule = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const handleAddModule = () => {
    setEditingModule(null);
    setModuleFormData({
      name: '',
      description: '',
      estimatedHours: null,
      budget: null,
    });
    setModuleDialogOpen(true);
  };

  const handleEditModule = (module: Module) => {
    setEditingModule(module);
    setModuleFormData({
      name: module.name,
      description: module.description,
      estimatedHours: module.estimatedHours,
      budget: module.budget,
    });
    setModuleDialogOpen(true);
  };

  const handleSaveModule = () => {
    if (!moduleFormData.name.trim()) return;

    if (editingModule) {
      setFormData(prev => ({
        ...prev,
        modules: prev.modules.map(m =>
          m.id === editingModule.id
            ? { ...m, ...moduleFormData }
            : m
        ),
      }));
    } else {
      const newModule: Module = {
        id: `module-${Date.now()}`,
        ...moduleFormData,
        subModules: [],
      };
      setFormData(prev => ({
        ...prev,
        modules: [...prev.modules, newModule],
      }));
    }
    setModuleDialogOpen(false);
    setEditingModule(null);
  };

  const handleDeleteModule = (moduleId: string) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.filter(m => m.id !== moduleId),
    }));
  };

  const handleAddSubModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setEditingSubModule(null);
    setSubModuleFormData({
      name: '',
      description: '',
      estimatedHours: null,
      budget: null,
    });
    setSubModuleDialogOpen(true);
  };

  const handleEditSubModule = (moduleId: string, subModule: SubModule) => {
    setSelectedModuleId(moduleId);
    setEditingSubModule({ moduleId, subModule });
    setSubModuleFormData({
      name: subModule.name,
      description: subModule.description,
      estimatedHours: subModule.estimatedHours,
      budget: subModule.budget,
    });
    setSubModuleDialogOpen(true);
  };

  const handleSaveSubModule = () => {
    if (!subModuleFormData.name.trim() || !selectedModuleId) return;

    if (editingSubModule) {
      setFormData(prev => ({
        ...prev,
        modules: prev.modules.map(m =>
          m.id === editingSubModule.moduleId
            ? {
                ...m,
                subModules: m.subModules.map(sm =>
                  sm.id === editingSubModule.subModule.id
                    ? { ...sm, ...subModuleFormData }
                    : sm
                ),
              }
            : m
        ),
      }));
    } else {
      const newSubModule: SubModule = {
        id: `submodule-${Date.now()}`,
        ...subModuleFormData,
      };
      setFormData(prev => ({
        ...prev,
        modules: prev.modules.map(m =>
          m.id === selectedModuleId
            ? { ...m, subModules: [...m.subModules, newSubModule] }
            : m
        ),
      }));
    }
    setSubModuleDialogOpen(false);
    setEditingSubModule(null);
    setSelectedModuleId(null);
  };

  const handleDeleteSubModule = (moduleId: string, subModuleId: string) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.map(m =>
        m.id === moduleId
          ? { ...m, subModules: m.subModules.filter(sm => sm.id !== subModuleId) }
          : m
      ),
    }));
  };

  const handleToggleTeamMember = (userId: number) => {
    setFormData(prev => ({
      ...prev,
      teamMembers: prev.teamMembers.includes(userId)
        ? prev.teamMembers.filter(id => id !== userId)
        : [...prev.teamMembers, userId],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSave) {
      onSave(formData);
    }
    console.log('Project Data:', formData);
  };

  const calculateModuleTotal = (module: Module) => {
    const moduleHours = module.estimatedHours || 0;
    const subModuleHours = module.subModules.reduce((sum, sm) => sum + (sm.estimatedHours || 0), 0);
    return moduleHours + subModuleHours;
  };

  const calculateModuleBudget = (module: Module) => {
    const moduleBudget = module.budget || 0;
    const subModuleBudget = module.subModules.reduce((sum, sm) => sum + (sm.budget || 0), 0);
    return moduleBudget + subModuleBudget;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50/50 to-slate-100/30 dark:from-slate-950 dark:to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBack} 
            className="mb-4 gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Create New Project</h1>
            <p className="text-muted-foreground">Fill in the project details to get started with your new project</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Project Basic Information */}
          <Card className="border border-slate-200/60 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
              <CardTitle className="text-xl font-semibold flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/40 dark:to-blue-800/20 rounded-lg border border-blue-200/50 dark:border-blue-800/30">
                  <Briefcase className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                Project Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="projectName" className="text-sm font-medium">Project Name *</Label>
                  <Input
                    id="projectName"
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                    placeholder="Enter project name"
                    className="h-11 text-base"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientName" className="text-sm font-medium">Client Name *</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    placeholder="Enter client name"
                    className="h-11"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status" className="text-sm font-medium">Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: ProjectFormData['status']) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planning">Planning</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="on-hold">On Hold</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    Start Date *
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="h-11"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate" className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    End Date *
                  </Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="h-11"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget" className="text-sm font-medium flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    Project Budget
                  </Label>
                  <Input
                    id="budget"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.budget || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        budget: e.target.value ? parseFloat(e.target.value) : null,
                      })
                    }
                    placeholder="0.00"
                    className="h-11"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    Description *
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the project objectives, scope, and key requirements..."
                    rows={5}
                    className="resize-none text-base"
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Modules Section */}
          <Card className="border border-slate-200/60 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-semibold flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-purple-100 to-purple-50 dark:from-purple-900/40 dark:to-purple-800/20 rounded-lg border border-purple-200/50 dark:border-purple-800/30">
                    <FolderPlus className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  Modules
                  {formData.modules.length > 0 && (
                    <span className="ml-2 px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                      {formData.modules.length}
                    </span>
                  )}
                </CardTitle>
                <Button 
                  type="button" 
                  onClick={handleAddModule} 
                  className="gap-2 shadow-sm hover:shadow-md transition-all"
                >
                  <Plus className="h-4 w-4" />
                  Add Module
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {formData.modules.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-900/20">
                  <FolderPlus className="h-16 w-16 mx-auto mb-4 text-slate-400 dark:text-slate-600" />
                  <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">No modules added yet</p>
                  <p className="text-sm text-slate-500 dark:text-slate-500 mb-4">Click "Add Module" to get started with your project modules</p>
                  <Button type="button" onClick={handleAddModule} variant="outline" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Your First Module
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.modules.map((module) => (
                    <Card 
                      key={module.id} 
                      className="border-l-4 border-l-primary shadow-md hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50"
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-3">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleModule(module.id)}
                                className="h-8 w-8 p-0 hover:bg-primary/10"
                              >
                                {expandedModules.has(module.id) ? (
                                  <ChevronDown className="h-5 w-5" />
                                ) : (
                                  <ChevronRight className="h-5 w-5" />
                                )}
                              </Button>
                              <h3 className="font-semibold text-lg text-foreground">{module.name}</h3>
                            </div>
                            {expandedModules.has(module.id) && (
                              <div className="ml-11 space-y-5 mt-4 pb-4">
                                {module.description && (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">Description</p>
                                    <p className="text-sm text-foreground leading-relaxed">{module.description}</p>
                                  </div>
                                )}
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200/50 dark:border-blue-800/30">
                                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">Estimated Hours</p>
                                    <p className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                                      {calculateModuleTotal(module)} hrs
                                    </p>
                                  </div>
                                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200/50 dark:border-green-800/30">
                                    <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-1">Budget</p>
                                    <p className="text-lg font-semibold text-green-900 dark:text-green-100">
                                      ${calculateModuleBudget(module).toLocaleString()}
                                    </p>
                                  </div>
                                </div>

                                {/* Sub-modules */}
                                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
                                  <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-semibold text-sm text-foreground">Sub-modules</h4>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleAddSubModule(module.id)}
                                      className="gap-2 h-8 text-xs"
                                    >
                                      <Plus className="h-3 w-3" />
                                      Add Sub-module
                                    </Button>
                                  </div>
                                  {module.subModules.length === 0 ? (
                                    <p className="text-sm text-muted-foreground ml-4">No sub-modules added yet.</p>
                                  ) : (
                                    <div className="space-y-3">
                                      {module.subModules.map((subModule) => (
                                        <Card key={subModule.id} className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 shadow-sm">
                                          <CardContent className="p-4">
                                            <div className="flex items-start justify-between gap-3">
                                              <div className="flex-1 min-w-0">
                                                <h5 className="font-semibold text-sm text-foreground mb-2">{subModule.name}</h5>
                                                {subModule.description && (
                                                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                                                    {subModule.description}
                                                  </p>
                                                )}
                                                <div className="flex gap-4 text-xs">
                                                  <div>
                                                    <span className="text-muted-foreground">Hours: </span>
                                                    <span className="font-semibold text-foreground">{subModule.estimatedHours || 0} hrs</span>
                                                  </div>
                                                  <div>
                                                    <span className="text-muted-foreground">Budget: </span>
                                                    <span className="font-semibold text-foreground">${(subModule.budget || 0).toLocaleString()}</span>
                                                  </div>
                                                </div>
                                              </div>
                                              <div className="flex gap-1">
                                                <Button
                                                  type="button"
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleEditSubModule(module.id, subModule)}
                                                  className="h-8 w-8 p-0 hover:bg-primary/10"
                                                >
                                                  <Edit className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button
                                                  type="button"
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => handleDeleteSubModule(module.id, subModule.id)}
                                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                >
                                                  <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                              </div>
                                            </div>
                                          </CardContent>
                                        </Card>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditModule(module)}
                              className="gap-2"
                            >
                              <Edit className="h-4 w-4" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteModule(module.id)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-2"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Team Members Section */}
          <Card className="border border-slate-200/60 dark:border-slate-800 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="border-b border-slate-200/60 dark:border-slate-800 pb-4">
              <CardTitle className="text-xl font-semibold flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/40 dark:to-emerald-800/20 rounded-lg border border-emerald-200/50 dark:border-emerald-800/30">
                  <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                Team Members
                {formData.teamMembers.length > 0 && (
                  <span className="ml-2 px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                    {formData.teamMembers.length} selected
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {users.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No users available</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className={`flex items-center space-x-3 p-4 border-2 rounded-lg transition-all duration-200 cursor-pointer ${
                        formData.teamMembers.includes(user.id)
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                      onClick={() => handleToggleTeamMember(user.id)}
                    >
                      <Checkbox
                        id={`user-${user.id}`}
                        checked={formData.teamMembers.includes(user.id)}
                        onCheckedChange={() => handleToggleTeamMember(user.id)}
                      />
                      <Label
                        htmlFor={`user-${user.id}`}
                        className="flex-1 cursor-pointer font-normal"
                      >
                        <div className="font-semibold text-foreground">{user.name}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Form Actions */}
          <div className="flex justify-end gap-4 pb-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="outline" onClick={onBack} size="lg" className="px-8">
              Cancel
            </Button>
            <Button type="submit" size="lg" className="gap-2 px-8 shadow-md hover:shadow-lg transition-all">
              <Save className="h-5 w-5" />
              Create Project
            </Button>
          </div>
        </form>
      </div>

      {/* Module Dialog */}
      <Dialog open={moduleDialogOpen} onOpenChange={setModuleDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl">{editingModule ? 'Edit Module' : 'Add Module'}</DialogTitle>
            <DialogDescription>
              {editingModule ? 'Update module details below' : 'Fill in the module information to add it to your project'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="moduleName">Module Name *</Label>
              <Input
                id="moduleName"
                value={moduleFormData.name}
                onChange={(e) =>
                  setModuleFormData({ ...moduleFormData, name: e.target.value })
                }
                placeholder="Enter module name"
                className="h-11"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="moduleDescription">Description</Label>
              <Textarea
                id="moduleDescription"
                value={moduleFormData.description}
                onChange={(e) =>
                  setModuleFormData({ ...moduleFormData, description: e.target.value })
                }
                placeholder="Describe the module functionality and requirements..."
                rows={4}
                className="resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="moduleEstimatedHours">Estimated Hours</Label>
                <Input
                  id="moduleEstimatedHours"
                  type="number"
                  min="0"
                  step="0.5"
                  value={moduleFormData.estimatedHours || ''}
                  onChange={(e) =>
                    setModuleFormData({
                      ...moduleFormData,
                      estimatedHours: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  placeholder="0"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="moduleBudget">Budget</Label>
                <Input
                  id="moduleBudget"
                  type="number"
                  min="0"
                  step="0.01"
                  value={moduleFormData.budget || ''}
                  onChange={(e) =>
                    setModuleFormData({
                      ...moduleFormData,
                      budget: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  placeholder="0.00"
                  className="h-11"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setModuleDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveModule}>
              {editingModule ? 'Update' : 'Add'} Module
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sub-module Dialog */}
      <Dialog open={subModuleDialogOpen} onOpenChange={setSubModuleDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingSubModule ? 'Edit Sub-module' : 'Add Sub-module'}
            </DialogTitle>
            <DialogDescription>
              {editingSubModule
                ? 'Update sub-module details below'
                : 'Fill in the sub-module information to add it to this module'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="subModuleName">Sub-module Name *</Label>
              <Input
                id="subModuleName"
                value={subModuleFormData.name}
                onChange={(e) =>
                  setSubModuleFormData({ ...subModuleFormData, name: e.target.value })
                }
                placeholder="Enter sub-module name"
                className="h-11"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subModuleDescription">Description</Label>
              <Textarea
                id="subModuleDescription"
                value={subModuleFormData.description}
                onChange={(e) =>
                  setSubModuleFormData({
                    ...subModuleFormData,
                    description: e.target.value,
                  })
                }
                placeholder="Describe the sub-module functionality..."
                rows={4}
                className="resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="subModuleEstimatedHours">Estimated Hours</Label>
                <Input
                  id="subModuleEstimatedHours"
                  type="number"
                  min="0"
                  step="0.5"
                  value={subModuleFormData.estimatedHours || ''}
                  onChange={(e) =>
                    setSubModuleFormData({
                      ...subModuleFormData,
                      estimatedHours: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  placeholder="0"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subModuleBudget">Budget</Label>
                <Input
                  id="subModuleBudget"
                  type="number"
                  min="0"
                  step="0.01"
                  value={subModuleFormData.budget || ''}
                  onChange={(e) =>
                    setSubModuleFormData({
                      ...subModuleFormData,
                      budget: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  placeholder="0.00"
                  className="h-11"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSubModuleDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveSubModule}>
              {editingSubModule ? 'Update' : 'Add'} Sub-module
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
