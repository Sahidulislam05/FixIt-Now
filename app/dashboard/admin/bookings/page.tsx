"use client";

import { useState } from "react";
import { useAdminBookings } from "@/hooks/queries/use-admin";
import { BookingStatus } from "@/lib/types";
import { BOOKING_STATUS_OPTIONS, formatBookingStatus } from "@/lib/booking-status";
import { formatTaka } from "@/lib/format";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SimplePagination } from "@/components/shared/simple-pagination";
import { BookingStatusBadge } from "@/components/shared/booking-status-badge";
import { Calendar, Search } from "lucide-react";

const PAGE_SIZE = 10;

export default function AdminBookingsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "ALL">(
    "ALL",
  );
  const [page, setPage] = useState(1);

  const [prevStatusFilter, setPrevStatusFilter] = useState(statusFilter);
  if (statusFilter !== prevStatusFilter) {
    setPrevStatusFilter(statusFilter);
    setPage(1);
  }

  const { data, isLoading: loading } = useAdminBookings({
    status: statusFilter === "ALL" ? undefined : statusFilter,
    page,
    limit: PAGE_SIZE,
  });
  const bookings = data?.bookings ?? [];
  const totalPages = data?.meta?.totalPages || 1;
  const totalCount = data?.meta?.total ?? bookings.length;

  const visibleBookings = bookings.filter((b) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      (b.customer?.name || "").toLowerCase().includes(q) ||
      (b.technician?.name || "").toLowerCase().includes(q) ||
      (b.service?.title || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Admin</p>
        <h1 className="mt-1 text-3xl font-semibold md:text-4xl">
          Global Bookings Oversight
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor and filter all customer service requests across the platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" /> All Bookings
            </span>
            <Badge variant="outline">{totalCount} Total</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search & Filter Inputs */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search customer, technician, service (this page)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as BookingStatus | "ALL")}
            >
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                {BOOKING_STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {formatBookingStatus(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Bookings Table */}
          {loading ? (
            <div className="space-y-3 pt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : visibleBookings.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Technician</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Date &amp; Time</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleBookings.map((b) => (
                      <TableRow key={b.id} className="animate-rise">
                        <TableCell className="font-semibold whitespace-nowrap">
                          {b.customer?.name || "Customer"}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {b.technician?.name || "Technician"}
                        </TableCell>
                        <TableCell className="max-w-[220px] truncate">{b.service?.title || "Service"}</TableCell>
                        <TableCell className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                          {new Date(b.scheduledDate).toLocaleString("en-GB", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell className="text-right font-display text-base font-semibold whitespace-nowrap">
                          {formatTaka(b.totalPrice)}
                        </TableCell>
                        <TableCell>
                          <BookingStatusBadge status={b.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <SimplePagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No booking records match your search or filter.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
