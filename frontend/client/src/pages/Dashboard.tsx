import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, RefreshCcw, Search, Globe, ShieldCheck, ShieldAlert } from 'lucide-react';
import api from '@/services/api';
import { LinkItem } from '@/types/link';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Dashboard = () => {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchLinks = async (showToast = false) => {
    setIsRefreshing(true);
    try {
      const response = await api.get<any>('/Links');
      // Handle both wrapped and direct array responses
      const data = response.data.data || response.data;
      setLinks(Array.isArray(data) ? data : []);
      if (showToast) toast.success('Đã cập nhật danh sách link');
    } catch (error) {
      console.error('Fetch links error:', error);
      toast.error('Không thể tải danh sách link');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleToggle = async (linkId: number, url: string, currentStatus: boolean) => {
    try {
      // Optimistic update
      setLinks(prev => prev.map(link => 
        link.url === url ? { ...link, isActive: !currentStatus } : link
      ));

      await api.post('/Links/toggle', JSON.stringify(url), {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      toast.success(`Đã ${!currentStatus ? 'bật' : 'tắt'} link thành công`);
    } catch (error) {
      console.error('Toggle link error:', error);
      toast.error('Không thể thay đổi trạng thái link');
      // Revert on error
      setLinks(prev => prev.map(link => 
        link.url === url ? { ...link, isActive: currentStatus } : link
      ));
    }
  };

  const filteredLinks = links.filter(link => 
    link.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination logic
  const totalItems = filteredLinks.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredLinks.slice(startIndex, endIndex);

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-900" />
        <p className="text-zinc-500 font-medium">Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">Danh sách Link</h2>
          <p className="text-zinc-500">Quản lý và thay đổi trạng thái các link của bạn trong IIS.</p>
        </div>
        <Button 
          variant="outline" 
          onClick={() => fetchLinks(true)} 
          disabled={isRefreshing}
          className="bg-white"
        >
          <RefreshCcw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      <Card className="border-zinc-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input 
                placeholder="Tìm kiếm link..." 
                className="pl-10 bg-zinc-50 border-zinc-200 focus:bg-white transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-auto max-h-[600px]">
          <div className="min-w-[600px]">
            <Table>
            <TableHeader className="bg-sky-50/50 sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-[80px] font-semibold text-zinc-900">STT</TableHead>
                <TableHead className="font-semibold text-zinc-900">URL</TableHead>
                <TableHead className="w-[150px] font-semibold text-zinc-900">Trạng thái</TableHead>
                <TableHead className="w-[100px] text-right font-semibold text-zinc-900">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence mode="popLayout">
                {currentItems.length > 0 ? (
                  currentItems.map((link, index) => (
                    <motion.tr 
                      key={`link-${link.linkId}-${startIndex + index}`}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="group hover:bg-sky-50/30 transition-colors"
                    >
                      <TableCell className="font-mono text-xs text-zinc-500">{startIndex + index + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-sky-100 rounded-md">
                            <Globe className="w-4 h-4 text-sky-600" />
                          </div>
                          <span className="font-medium text-zinc-900">{link.url}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {link.isActive ? (
                            <div className="flex items-center gap-1.5 text-sky-600 bg-sky-50 px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                              <ShieldCheck className="w-3 h-3" />
                              Hoạt động
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-zinc-400 bg-zinc-100 px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                              <ShieldAlert className="w-3 h-3" />
                              Dừng
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Switch 
                          checked={link.isActive}
                          onCheckedChange={() => handleToggle(link.linkId, link.url, link.isActive)}
                          className="data-[state=checked]:bg-sky-500"
                        />
                      </TableCell>
                    </motion.tr>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-zinc-500">
                      Không tìm thấy link nào.
                    </TableCell>
                  </TableRow>
                )}
              </AnimatePresence>
            </TableBody>
          </Table>
          </div>
        </CardContent>
        
        {totalItems > 0 && (
          <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 border-t border-zinc-100">
            <div className="flex items-center gap-4 text-sm text-zinc-500">
              <div className="flex items-center gap-2">
                <span>Hiển thị</span>
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={(value) => setItemsPerPage(Number(value))}
                >
                  <SelectTrigger className="h-8 w-[70px] bg-white border-zinc-200">
                    <SelectValue placeholder={itemsPerPage} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
                <span>mục</span>
              </div>
              <span className="hidden sm:inline">
                Đang xem {startIndex + 1} - {Math.min(endIndex, totalItems)} trong tổng số {totalItems}
              </span>
            </div>

            <Pagination className="justify-end w-auto mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); handlePageChange(currentPage - 1); }}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-sky-50 hover:text-sky-600"}
                  />
                </PaginationItem>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(page => {
                    // Show first, last, current, and pages around current
                    return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1;
                  })
                  .map((page, index, array) => {
                    const showEllipsis = index > 0 && page - array[index - 1] > 1;
                    return (
                      <React.Fragment key={`page-${page}`}>
                        {showEllipsis && (
                          <PaginationItem key={`ellipsis-${page}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        )}
                        <PaginationItem key={`item-${page}`}>
                          <PaginationLink 
                            href="#" 
                            onClick={(e) => { e.preventDefault(); handlePageChange(page); }}
                            isActive={currentPage === page}
                            className={currentPage === page ? "bg-sky-600 text-white hover:bg-sky-700 border-sky-600" : "cursor-pointer hover:bg-sky-50 hover:text-sky-600"}
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      </React.Fragment>
                    );
                  })}

                <PaginationItem>
                  <PaginationNext 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1); }}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-sky-50 hover:text-sky-600"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
