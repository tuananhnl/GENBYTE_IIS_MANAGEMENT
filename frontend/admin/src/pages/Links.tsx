import React, { useState, useEffect, useMemo } from 'react';
import api from '../lib/api';
import { Link as LinkType } from '../types';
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
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { 
  Search, 
  RefreshCw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Globe,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'motion/react';

const Switch: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={cn(
      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2",
      checked ? "bg-blue-600" : "bg-zinc-200"
    )}
  >
    <span
      className={cn(
        "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
        checked ? "translate-x-5" : "translate-x-0"
      )}
    />
  </button>
);

export const Links: React.FC = () => {
  const [links, setLinks] = useState<LinkType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchLinks = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/Links');
      // Handle both simple array and { success: true, data: [...] } structure
      setLinks(response.data.data || response.data);
    } catch (error) {
      toast.error('Không thể tải danh sách link');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleToggle = async (id: number, url: string) => {
    // Optimistic update: change the state immediately in the UI
    setLinks(prev => prev.map(link => 
      link.url.toLowerCase() === url.toLowerCase() ? { ...link, isActive: !link.isActive } : link
    ));

    try {
      // API expects the URL string in the request body
      await api.post('/Links/toggle', url, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      toast.success('Cập nhật trạng thái thành công');
    } catch (error) {
      // Rollback if the API call fails
      setLinks(prev => prev.map(link => 
        link.linkId === id ? { ...link, isActive: !link.isActive } : link
      ));
      toast.error('Không thể cập nhật trạng thái link');
    }
  };

  const filteredLinks = useMemo(() => {
    return links.filter(link => 
      link.url.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [links, searchTerm]);

  const totalPages = Math.ceil(filteredLinks.length / itemsPerPage);
  const paginatedLinks = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLinks.slice(start, start + itemsPerPage);
  }, [filteredLinks, currentPage]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Tìm kiếm URL..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-10 bg-white border-zinc-200"
          />
        </div>
        <Button 
          variant="outline" 
          onClick={fetchLinks}
          className="flex items-center gap-2 border-zinc-200 hover:bg-zinc-50"
        >
          <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          Làm mới
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-50/50">
              <TableRow>
                <TableHead className="w-[80px] font-semibold text-zinc-900">STT</TableHead>
                <TableHead className="w-[150px] font-semibold text-zinc-900">Mã khách hàng</TableHead>
                <TableHead className="font-semibold text-zinc-900">Tên Link (URL)</TableHead>
                <TableHead className="font-semibold text-zinc-900">Trạng thái</TableHead>
                <TableHead className="text-right font-semibold text-zinc-900">Hành động</TableHead>
              </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`link-skeleton-${i}`}>
                  <TableCell colSpan={4} className="h-16">
                    <div className="flex items-center space-x-4 animate-pulse">
                      <div className="h-4 bg-zinc-100 rounded w-full"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : paginatedLinks.length > 0 ? (
              paginatedLinks.map((link, index) => (
                <TableRow key={`link-row-${link.linkId}-${index}`} className="group hover:bg-zinc-50/50 transition-colors">
                  <TableCell className="font-medium text-zinc-500">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </TableCell>
                  <TableCell className="font-semibold text-zinc-900">
                    {link.userCode || <span className="text-zinc-400 font-normal italic">Chưa đăng ký</span>}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100">
                        <Globe size={20} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-zinc-900">{link.url}</span>
                        <a 
                          href={`https://${link.url}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-zinc-400 hover:text-blue-600 transition-colors"
                        >
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline"
                      className={cn(
                        "gap-1.5 px-3 py-1 rounded-full font-bold text-[10px] uppercase tracking-wider border",
                        link.isActive 
                          ? "bg-blue-50 text-blue-600 border-blue-100" 
                          : "bg-zinc-50 text-zinc-400 border-zinc-100"
                      )}
                    >
                      <ShieldCheck size={12} className={link.isActive ? "text-blue-600" : "text-zinc-300"} />
                      {link.isActive ? "HOẠT ĐỘNG" : "DỪNG"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Switch 
                      checked={link.isActive} 
                      onChange={() => handleToggle(link.linkId, link.url)} 
                    />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center text-zinc-500">
                  Không tìm thấy link nào phù hợp.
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
            Hiển thị <span className="font-medium text-zinc-900">{paginatedLinks.length}</span> trên <span className="font-medium text-zinc-900">{filteredLinks.length}</span> kết quả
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
                key={`link-page-${i + 1}`}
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
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
