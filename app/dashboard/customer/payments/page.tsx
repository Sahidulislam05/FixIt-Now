"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { getMyPayments } from "@/lib/api/payments";
import { formatTaka } from "@/lib/format";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { SimplePagination } from "@/components/shared/simple-pagination";
import { CreditCard } from "lucide-react";
import { Payment } from "@/lib/types";

const PAGE_SIZE = 10;

function renderPaymentStatusBadge(status: string) {
  switch (status) {
    case "PAID":
      return (
        <Badge className="bg-success/10 text-success border-success/20">
          PAID
        </Badge>
      );
    case "PENDING":
      return (
        <Badge className="bg-highlight/10 text-primary border-primary/20">
          PENDING
        </Badge>
      );
    case "FAILED":
      return (
        <Badge className="bg-destructive/10 text-destructive border-destructive/20">
          FAILED
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge className="bg-muted-foreground/10 text-muted-foreground border-muted-foreground/20">
          CANCELLED
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function CustomerPaymentsHistoryPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let cancelled = false;

    getMyPayments({ page, limit: PAGE_SIZE })
      .then((res) => {
        if (cancelled) return;
        setPayments(res.data);
        setTotalPages(res.meta?.totalPages || 1);
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load payment history");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Customer</p>
        <h1 className="mt-1 text-3xl font-semibold md:text-4xl">Payment History</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View all your completed transaction records
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-primary" /> Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : payments.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((pmt) => (
                      <TableRow key={pmt.id} className="animate-rise">
                        <TableCell className="font-mono text-xs whitespace-nowrap">
                          {pmt.tranId || pmt.id}
                        </TableCell>
                        <TableCell className="max-w-[220px] truncate font-medium">
                          {pmt.booking?.service?.title || "Service"}
                        </TableCell>
                        <TableCell className="text-right font-display text-base font-semibold whitespace-nowrap">
                          {formatTaka(pmt.amount)}
                        </TableCell>
                        <TableCell>
                          {renderPaymentStatusBadge(pmt.status || "PAID")}
                        </TableCell>
                        <TableCell className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                          {pmt.createdAt
                            ? new Date(pmt.createdAt).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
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
              No payment transactions found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
