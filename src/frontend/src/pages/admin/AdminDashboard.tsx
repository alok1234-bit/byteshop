import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdminGetAllOrders, useProducts } from "@/hooks/useBackend";
import { Link } from "@tanstack/react-router";
import { DollarSign, Package, ShoppingBag, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const CATEGORY_DATA = [
  { category: "Electronics", orders: 38 },
  { category: "Clothing", orders: 24 },
  { category: "Home", orders: 18 },
  { category: "Sports", orders: 14 },
  { category: "Books", orders: 9 },
];

export default function AdminDashboard() {
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: orders, isLoading: ordersLoading } = useAdminGetAllOrders();

  const revenueData = useMemo(
    () =>
      DAYS.map((day) => ({
        day,
        revenue: Math.round(Math.random() * 3500 + 800),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const totalRevenue = useMemo(
    () => (orders ?? []).reduce((s, o) => s + o.totalAmount, 0),
    [orders],
  );
  const pendingOrders = useMemo(
    () => (orders ?? []).filter((o) => o.status === "pending").length,
    [orders],
  );
  const topProducts = useMemo(() => (products ?? []).slice(0, 5), [products]);

  const stats = useMemo(
    () => [
      {
        label: "Total Orders",
        value: (orders ?? []).length.toString(),
        icon: ShoppingBag,
        sub: "All time",
      },
      {
        label: "Total Revenue",
        value: `$${totalRevenue.toFixed(2)}`,
        icon: DollarSign,
        sub: "All time",
      },
      {
        label: "Pending Orders",
        value: pendingOrders.toString(),
        icon: TrendingUp,
        sub: "Awaiting action",
      },
      {
        label: "Total Products",
        value: (products ?? []).length.toString(),
        icon: Package,
        sub: "In catalogue",
      },
    ],
    [orders, products, totalRevenue, pendingOrders],
  );

  return (
    <AdminLayout title="Dashboard">
      <div
        className="px-4 sm:px-6 lg:px-8 py-6 space-y-6"
        data-ocid="admin_dashboard_page"
      >
        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card
              key={stat.label}
              className="border-border bg-card"
              data-ocid={`admin_dashboard.stat_card.${stat.label.toLowerCase().replace(/ /g, "_")}`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <stat.icon className="w-4 h-4 text-primary" />
                  </div>
                </div>
                {ordersLoading || productsLoading ? (
                  <Skeleton className="h-7 w-16 mb-1" />
                ) : (
                  <p className="font-display font-bold text-2xl text-foreground">
                    {stat.value}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-0.5">
                  {stat.label}
                </p>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">
                  {stat.sub}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-5 gap-4">
          <Card
            className="border-border lg:col-span-3"
            data-ocid="admin_dashboard.revenue_chart"
          >
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base text-foreground">
                Revenue — Last 7 Days
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={revenueData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(var(--border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{
                      fontSize: 11,
                      fill: "oklch(var(--muted-foreground))",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "oklch(var(--muted-foreground))",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(var(--card))",
                      border: "1px solid oklch(var(--border))",
                      borderRadius: "8px",
                      color: "oklch(var(--foreground))",
                      fontSize: 12,
                    }}
                    formatter={(v: number) => [`$${v}`, "Revenue"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="oklch(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: "oklch(var(--primary))", r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card
            className="border-border lg:col-span-2"
            data-ocid="admin_dashboard.category_chart"
          >
            <CardHeader className="pb-2">
              <CardTitle className="font-display text-base text-foreground">
                Orders by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={CATEGORY_DATA} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(var(--border))"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{
                      fontSize: 11,
                      fill: "oklch(var(--muted-foreground))",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="category"
                    type="category"
                    tick={{
                      fontSize: 11,
                      fill: "oklch(var(--muted-foreground))",
                    }}
                    axisLine={false}
                    tickLine={false}
                    width={70}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(var(--card))",
                      border: "1px solid oklch(var(--border))",
                      borderRadius: "8px",
                      color: "oklch(var(--foreground))",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="orders"
                    fill="oklch(var(--primary))"
                    radius={[0, 4, 4, 0]}
                    fillOpacity={0.85}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top products table */}
        <Card
          className="border-border"
          data-ocid="admin_dashboard.top_products"
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="font-display text-base text-foreground">
                Top Products
              </CardTitle>
              <Link
                to="/admin/products"
                className="text-xs text-primary hover:underline"
                data-ocid="admin_dashboard.products_link"
              >
                View all →
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {productsLoading ? (
              <div className="p-5 space-y-3">
                {["a", "b", "c", "d", "e"].map((k) => (
                  <Skeleton key={k} className="h-10 rounded-lg" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs text-muted-foreground font-medium pl-5">
                      Product
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium">
                      Category
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium text-right">
                      Price
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground font-medium text-right pr-5">
                      Stock
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((p, i) => (
                    <TableRow
                      key={p.id}
                      className="border-border"
                      data-ocid={`admin_dashboard.product_row.${i + 1}`}
                    >
                      <TableCell className="pl-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-8 h-8 rounded-md object-cover bg-muted flex-shrink-0 border border-border"
                          />
                          <span className="font-medium text-sm text-foreground truncate max-w-[180px]">
                            {p.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="text-[10px] border-border capitalize"
                        >
                          {p.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        ${p.price.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right pr-5 text-sm">
                        <span
                          className={`font-medium ${p.stock < 10 ? "text-destructive" : "text-foreground"}`}
                        >
                          {p.stock}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {topProducts.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center py-10 text-muted-foreground text-sm"
                        data-ocid="admin_dashboard.top_products_empty_state"
                      >
                        No products yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
