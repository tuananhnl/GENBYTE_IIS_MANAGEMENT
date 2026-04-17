import React, { useState, useEffect, useMemo } from 'react';
import api from '../lib/api';
import { User, Link as LinkType, UserCreateRequest, UserUpdateRequest } from '../types';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';
import { 
  Search, 
  UserPlus, 
  Edit2, 
  Trash2, 
  Key, 
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  User as UserIcon,
  Eye,
  EyeOff,
  Globe,
  ExternalLink
} from 'lucide-react';
import { cn } from '../lib/utils';

export const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [links, setLinks] = useState<LinkType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const itemsPerPage = 10;

  // Form states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [resetData, setResetData] = useState({ userId: 0, userCode: '', newPassword: '' });
  const [selectedUserLinks, setSelectedUserLinks] = useState<LinkType[]>([]);
  const [isFetchingLinks, setIsFetchingLinks] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<UserCreateRequest>({
    userCode: '',
    password: '',
    userName: '',
    role: 'Cuastomer',
    linkIds: []
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [usersRes, linksRes] = await Promise.all([
        api.get('/users'),
        api.get('/Links')
      ]);
      // Handle the { success: true, data: [...] } structure
      setUsers(usersRes.data.data || usersRes.data);
      setLinks(linksRes.data.data || linksRes.data);
    } catch (error) {
      toast.error('Không thể tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenDialog = async (user?: User) => {
    if (user) {
      setEditingUser(user);
      setIsFetchingLinks(true);
      setFormData({
        userCode: user.userCode,
        userName: user.userName || '',
        role: user.role,
        linkIds: []
      });
      
      try {
        const response = await api.get(`/users/${user.userId}/links`);
        const userLinks = response.data.data || response.data;
        setSelectedUserLinks(userLinks);
        setFormData(prev => ({
          ...prev,
          linkIds: userLinks.map((l: LinkType) => l.url)
        }));
      } catch (error) {
        toast.error('Không thể tải danh sách link của người dùng');
      } finally {
        setIsFetchingLinks(false);
      }
    } else {
      setEditingUser(null);
      setSelectedUserLinks([]);
      setFormData({
        userCode: '',
        password: '',
        userName: '',
        role: 'Customer',
        linkIds: []
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        // Step 1: Update user info
        const updateData = {
          userId: editingUser.userId,
          userName: formData.userName,
          role: formData.role
        };
        await api.put('/users/update', updateData);
        
        // Step 2: Delete existing links for this user
        try {
          await api.delete(`/Links/delete/${editingUser.userId}`);
        } catch (err) {
          console.warn('Could not delete existing links, they might not exist yet');
        }

        // Step 3: Re-create links
        if (formData.linkIds && formData.linkIds.length > 0) {
          const linkPromises = formData.linkIds.map(url => 
            api.post('/Links/create', {
              userId: editingUser.userId,
              url: url
            })
          );
          await Promise.all(linkPromises);
        }
        
        toast.success('Cập nhật người dùng và danh sách link thành công');
      } else {
        // Step 1: Create the user
        const userCreateData = {
          userCode: formData.userCode,
          userName: formData.userName,
          role: formData.role,
          password: formData.password
        };
        
        const userResponse = await api.post('/users/create', userCreateData);
        const newUser = userResponse.data.data;
        const newUserId = newUser.userId;

        // Step 2: Create links for this user if any are selected
        if (formData.linkIds && formData.linkIds.length > 0) {
          const linkPromises = formData.linkIds.map(url => 
            api.post('/Links/create', {
              userId: newUserId,
              url: url
            })
          );
          await Promise.all(linkPromises);
        }
        
        toast.success('Thêm người dùng và gán link thành công');
      }
      setIsDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Có lỗi xảy ra khi lưu thông tin');
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    const userId = userToDelete.userId;
    try {
      // Step 1: Delete all links of the user
      try {
        await api.delete(`/Links/delete/${userId}`);
      } catch (err) {
        console.warn('Could not delete user links, they might not exist');
      }

      // Step 2: Delete the user
      await api.delete(`/users/delete/${userId}`);
      
      toast.success('Xóa người dùng thành công');
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
      fetchData();
    } catch (error) {
      toast.error('Không thể xóa người dùng');
    }
  };

  const confirmDelete = (user: User) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleOpenResetDialog = (user: User) => {
    setResetData({ userId: user.userId, userCode: user.userCode, newPassword: '' });
    setIsResetDialogOpen(true);
  };

  const handleResetPassword = async () => {
    if (!resetData.newPassword) {
      toast.error('Vui lòng nhập mật khẩu mới');
      return;
    }
    try {
      await api.post('/users/reset-password', { 
        userId: resetData.userId, 
        newPassword: resetData.newPassword 
      });
      toast.success(`Đã đặt lại mật khẩu cho ${resetData.userCode} thành công`);
      setIsResetDialogOpen(false);
    } catch (error) {
      toast.error('Không thể đặt lại mật khẩu');
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter(user => 
      user.userCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.userName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, currentPage]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Tìm kiếm người dùng..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-10 bg-white border-zinc-200"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button 
            variant="outline" 
            onClick={fetchData}
            className="flex-1 md:flex-none border-zinc-200"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          </Button>
          <Button 
            onClick={() => handleOpenDialog()}
            className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 gap-2"
          >
            <UserPlus size={16} />
            Thêm người dùng
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-50/50">
            <TableRow>
              <TableHead className="w-[80px] font-semibold text-zinc-900">STT</TableHead>
              <TableHead className="font-semibold text-zinc-900">Người dùng</TableHead>
              <TableHead className="font-semibold text-zinc-900">Vai trò</TableHead>
              <TableHead className="text-right font-semibold text-zinc-900">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`user-skeleton-${i}`}>
                  <TableCell colSpan={4} className="h-16">
                    <div className="flex items-center space-x-4 animate-pulse">
                      <div className="h-4 bg-zinc-100 rounded w-full"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : paginatedUsers.length > 0 ? (
              paginatedUsers.map((user, index) => (
                <TableRow key={`user-row-${user.userId}-${index}`} className="group hover:bg-zinc-50/50 transition-colors">
                  <TableCell className="font-medium text-zinc-500">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold text-zinc-900">{user.userCode}</span>
                      <span className="text-xs text-zinc-500">{user.userName || 'Chưa cập nhật tên'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {user.role === 'Admin' ? (
                        <ShieldCheck size={16} className="text-blue-600" />
                      ) : (
                        <UserIcon size={16} className="text-zinc-400" />
                      )}
                      <span className={cn(
                        "text-sm font-medium",
                        user.role === 'Admin' ? "text-blue-700" : "text-zinc-600"
                      )}>
                        {user.role}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenResetDialog(user)}
                        className="text-zinc-400 hover:text-amber-600 hover:bg-amber-50"
                        title="Đặt lại mật khẩu"
                      >
                        <Key size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(user)}
                        className="text-zinc-400 hover:text-blue-600 hover:bg-blue-50"
                        title="Sửa thông tin"
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => confirmDelete(user)}
                        className="text-zinc-400 hover:text-red-600 hover:bg-red-50"
                        title="Xóa người dùng"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center text-zinc-500">
                  Không tìm thấy người dùng nào.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-zinc-500">
            Hiển thị <span className="font-medium text-zinc-900">{paginatedUsers.length}</span> trên <span className="font-medium text-zinc-900">{filteredUsers.length}</span> kết quả
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="border-zinc-200"
            >
              <ChevronLeft size={16} />
            </Button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <Button
                key={`user-page-${i + 1}`}
                variant={currentPage === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(i + 1)}
                className={cn(
                  "w-9 h-9 rounded-lg",
                  currentPage === i + 1 ? "bg-blue-600 hover:bg-blue-700" : "border-zinc-200"
                )}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="border-zinc-200"
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600">Xác nhận xóa</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa người dùng <strong>{userToDelete?.userCode}</strong>? 
              Hành động này sẽ xóa toàn bộ dữ liệu liên quan và không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Xác nhận xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Đặt lại mật khẩu</DialogTitle>
            <DialogDescription>
              Nhập mật khẩu mới cho người dùng <strong>{resetData.userCode}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Mật khẩu mới</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  value={resetData.newPassword}
                  onChange={(e) => setResetData({ ...resetData, newPassword: e.target.value })}
                  placeholder="Nhập mật khẩu mới..."
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResetDialogOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleResetPassword} className="bg-amber-600 hover:bg-amber-700">
              Xác nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingUser ? 'Sửa người dùng' : 'Thêm người dùng mới'}</DialogTitle>
            <DialogDescription>
              Nhập thông tin người dùng và gán các link truy cập.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userCode">Mã người dùng</Label>
                <Input
                  id="userCode"
                  value={formData.userCode}
                  onChange={(e) => setFormData({ ...formData, userCode: e.target.value })}
                  required
                  disabled={!!editingUser}
                  className={editingUser ? "bg-zinc-50 cursor-not-allowed" : ""}
                />
              </div>
              {!editingUser && (
                <div className="space-y-2">
                  <Label htmlFor="password">Mật khẩu</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="userName">Tên người dùng</Label>
                <Input
                  id="userName"
                  value={formData.userName}
                  onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Vai trò</Label>
                <select
                  id="role"
                  className="w-full h-10 px-3 rounded-md border border-zinc-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="Customer">Customer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Danh sách Link truy cập</Label>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsAddingLink(!isAddingLink)}
                  className="h-8 text-xs gap-1"
                >
                  {isAddingLink ? 'Đóng' : 'Thêm Link'}
                </Button>
              </div>

              {isAddingLink && (
                <div className="p-4 border border-blue-100 rounded-xl bg-blue-50/30 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                  <p className="text-xs font-medium text-blue-600">Chọn link để gán cho người dùng:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                    {links.map((link, index) => {
                      const checkboxId = `assign-link-${link.linkId}-${index}`;
                      const isChecked = formData.linkIds.some(url => url.toLowerCase() === link.url.toLowerCase());
                      
                      return (
                        <div key={checkboxId} className="flex items-center space-x-2">
                          <Checkbox
                            id={checkboxId}
                            checked={isChecked}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData(prev => ({ 
                                  ...prev, 
                                  linkIds: [...new Set([...prev.linkIds, link.url])] 
                                }));
                                // Update display list
                                setSelectedUserLinks(prev => {
                                  if (!prev.find(l => l.url.toLowerCase() === link.url.toLowerCase())) {
                                    return [...prev, link];
                                  }
                                  return prev;
                                });
                              } else {
                                setFormData(prev => ({ 
                                  ...prev, 
                                  linkIds: prev.linkIds.filter(url => url.toLowerCase() !== link.url.toLowerCase()) 
                                }));
                                // Update display list
                                setSelectedUserLinks(prev => prev.filter(l => l.url.toLowerCase() !== link.url.toLowerCase()));
                              }
                            }}
                          />
                          <label
                            htmlFor={checkboxId}
                            className="text-xs font-medium leading-none cursor-pointer truncate"
                          >
                            {link.url}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="border border-zinc-100 rounded-xl overflow-hidden bg-white">
                <Table>
                  <TableHeader className="bg-zinc-50/50">
                    <TableRow>
                      <TableHead className="w-[60px] h-9 text-xs">STT</TableHead>
                      <TableHead className="h-9 text-xs">Tên Link (URL)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isFetchingLinks ? (
                      Array.from({ length: 2 }).map((_, i) => (
                        <TableRow key={`edit-link-skeleton-${i}`}>
                          <TableCell colSpan={2} className="h-10">
                            <div className="h-3 bg-zinc-50 rounded w-full animate-pulse"></div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : selectedUserLinks.length > 0 ? (
                      selectedUserLinks.map((link, index) => (
                        <TableRow key={`edit-user-link-${link.linkId}-${index}`} className="h-10">
                          <TableCell className="text-xs text-zinc-500 py-2">{index + 1}</TableCell>
                          <TableCell className="text-xs font-medium text-zinc-900 py-2">{link.url}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={2} className="h-20 text-center text-xs text-zinc-400">
                          Chưa có link nào được gán.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingUser ? 'Cập nhật' : 'Thêm mới'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
};
