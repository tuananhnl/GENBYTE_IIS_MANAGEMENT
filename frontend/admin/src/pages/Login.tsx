import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Shield, Lock, User as UserIcon, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { encryptData } from '../lib/utils';

export const Login: React.FC = () => {
  const [userCode, setUserCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  

  const handleSubmit = async (e: React.FormEvent) => {  
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', { userCode, password: encryptData(password) });
      const { accessToken, user } = response.data.data;
      
      if (user.role !== 'Admin') {
        toast.error('Chỉ tài khoản Admin mới có quyền truy cập hệ thống này.');
        return;
      }

      login(accessToken, user);
      toast.success('Đăng nhập thành công!');
      navigate('/links');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/5 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-4 z-10"
      >
        <Card className="border-zinc-200 bg-white shadow-xl">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
            <img
              src="/images/logo.png"
              alt="Logo"
              className="w-[300px] h-[100px] object-contain"
            />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">IIS Link Manager Admin</CardTitle>
          <CardDescription>
            Nhập thông tin tài khoản để đăng nhập
          </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="userCode" className="text-zinc-700">Tài khoản</Label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 h-4 w-4 text-sky-400" />
                  <Input
                    id="userCode"
                    type="text"
                    placeholder="Nhập tài khoản"
                    value={userCode}
                    onChange={(e) => setUserCode(e.target.value)}
                    className="pl-10 bg-white border-sky-200 text-zinc-900 placeholder:text-zinc-400 focus:ring-blue-600 focus-visible:ring-sky-500"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-zinc-700">Mật khẩu</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-sky-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 bg-white border-sky-200 text-zinc-900 placeholder:text-zinc-400 focus:ring-blue-600 focus-visible:ring-sky-500"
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
              <Button 
                type="submit" 
                className="w-full bg-sky-600 hover:bg-sky-700 text-white"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : (
                  'Đăng nhập'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
