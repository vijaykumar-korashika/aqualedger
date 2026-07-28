from decimal import Decimal
from django.utils import timezone
from django.db.models import Sum, F, DecimalField
from django.db.models.functions import Coalesce
from rest_framework.views import APIView
from rest_framework.response import Response

from customers.models import Customer
from products.models import Product
from sales.models import Sale
from payments.models import Payment


class DashboardSummaryView(APIView):

    def get(self, request):
        today = timezone.localdate()

        # ==========================================
        # TODAY'S SALES
        # ==========================================
        # Using __date__gte prevents naive datetime warnings for DateTimeFields
        today_sales = Sale.objects.filter(
            sale_date__date__gte=today
        ).aggregate(
            total=Coalesce(
                Sum("grand_total"),
                Decimal("0.00"),
                output_field=DecimalField(max_digits=18, decimal_places=2)
            )
        )["total"]

        today_invoices = Sale.objects.filter(
            sale_date__date__gte=today
        ).count()

        # ==========================================
        # TODAY'S PAYMENTS RECEIVED
        # ==========================================
        today_payments = Payment.objects.filter(
            payment_date__date__gte=today
        ).aggregate(
            total=Coalesce(
                Sum("amount"),
                Decimal("0.00"),
                output_field=DecimalField(max_digits=18, decimal_places=2)
            )
        )["total"]

        payment_customers = Payment.objects.filter(
            payment_date__date__gte=today
        ).values("customer").distinct().count()

        # ==========================================
        # TOTAL OUTSTANDING
        # ==========================================
        total_outstanding = Sale.objects.aggregate(
            total=Coalesce(
                Sum(
                    F("grand_total") - F("paid_amount"),
                    output_field=DecimalField(max_digits=18, decimal_places=2)
                ),
                Decimal("0.00"),
                output_field=DecimalField(max_digits=18, decimal_places=2)
            )
        )["total"]

        active_credit_accounts = Sale.objects.filter(
            payment_status__in=["Pending", "Partial"]
        ).values("customer").distinct().count()

        # ==========================================
        # STOCK VALUE & LOW STOCK
        # ==========================================
        stock_value = Product.objects.aggregate(
            total=Coalesce(
                Sum(
                    F("stock_quantity") * F("purchase_price"),
                    output_field=DecimalField(max_digits=18, decimal_places=2)
                ),
                Decimal("0.00"),
                output_field=DecimalField(max_digits=18, decimal_places=2)
            )
        )["total"]

        total_products = Product.objects.count()

        low_stock_products = Product.objects.filter(
            stock_quantity__lte=F("minimum_stock")
        ).count()

        # ==========================================
        # CUSTOMERS
        # ==========================================
        total_customers = Customer.objects.count()

        active_customers = Customer.objects.filter(
            status="Active"
        ).count()

        recent_customers_qs = Customer.objects.order_by("-id")[:5]

        recent_customers = [
            {
                "id": cust.id,
                "customer_code": getattr(cust, "customer_code", f"CUST-{cust.id}"),
                "customer_name": getattr(cust, "customer_name", "N/A"),
                "phone": getattr(cust, "phone", "N/A"),
                "email": getattr(cust, "email", "N/A"),
                "status": getattr(cust, "status", "Active"),
            }
            for cust in recent_customers_qs
        ]

        # ==========================================
        # UNIFIED RESPONSE
        # ==========================================
        return Response({
            "today": str(today),
            "today_sales": {
                "amount": float(today_sales),
                "invoice_count": today_invoices,
            },
            "payments_received": {
                "amount": float(today_payments),
                "customer_count": payment_customers,
            },
            "total_outstanding": {
                "amount": float(total_outstanding),
                "active_credit_accounts": active_credit_accounts,
            },
            "stock": {
                "value": float(stock_value),
                "total_products": total_products,
                "low_stock_products": low_stock_products,
            },
            "customers": {
                "total": total_customers,
                "active": active_customers,
            },
            "recent_customers": recent_customers,
        })