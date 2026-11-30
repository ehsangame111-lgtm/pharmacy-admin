"use client";

import React from "react";
import { ShippingLabelManager } from "@/components/shipping-labels/shipping-label-manager";

interface ShippingTabProps {
  orders: any[];
  onRefreshOrders: () => void;
}

export function ShippingTab({ orders, onRefreshOrders }: ShippingTabProps) {
  return (
    <div className="space-y-6">
      <ShippingLabelManager orders={orders} onRefreshOrders={onRefreshOrders} />
    </div>
  );
}
