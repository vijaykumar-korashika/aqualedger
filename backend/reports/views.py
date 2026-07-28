from decimal import Decimal

from django.db import models
from django.db.models import Sum
from django.db.models.functions import Coalesce
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from customers.models import Customer
from products.models import Product
from sales.models import Sale
from payments.models import Payment
from expenses.models import Expense


class ReportsSummaryView(APIView):

    def get(self, request):

        try:

            # =====================================================
            # CURRENT DATE
            # =====================================================

            today = timezone.localdate()

            current_year = today.year
            current_month = today.month


            # =====================================================
            # TIMEZONE-AWARE DATE RANGE
            # =====================================================

            # Start of today
            today_start = timezone.make_aware(
                timezone.datetime.combine(
                    today,
                    timezone.datetime.min.time()
                )
            )

            # Start of tomorrow
            tomorrow = today + timezone.timedelta(days=1)

            tomorrow_start = timezone.make_aware(
                timezone.datetime.combine(
                    tomorrow,
                    timezone.datetime.min.time()
                )
            )


            # =====================================================
            # START OF CURRENT MONTH
            # =====================================================

            month_start_date = today.replace(
                day=1
            )

            month_start = timezone.make_aware(
                timezone.datetime.combine(
                    month_start_date,
                    timezone.datetime.min.time()
                )
            )


            # =====================================================
            # START OF NEXT MONTH
            # =====================================================

            if current_month == 12:

                next_month_date = today.replace(
                    year=current_year + 1,
                    month=1,
                    day=1
                )

            else:

                next_month_date = today.replace(
                    month=current_month + 1,
                    day=1
                )


            next_month_start = timezone.make_aware(
                timezone.datetime.combine(
                    next_month_date,
                    timezone.datetime.min.time()
                )
            )


            # =====================================================
            # CUSTOMER REPORT
            # =====================================================

            total_customers = Customer.objects.count()

            active_customers = Customer.objects.filter(
                status="Active"
            ).count()

            inactive_customers = Customer.objects.filter(
                status="Inactive"
            ).count()


            # =====================================================
            # CUSTOMER OUTSTANDING
            # =====================================================

            total_outstanding = Customer.objects.aggregate(

                total=Coalesce(
                    Sum("outstanding"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # PRODUCT REPORT
            # =====================================================

            total_products = Product.objects.count()

            active_products = Product.objects.filter(
                status="Active"
            ).count()

            low_stock_products = Product.objects.filter(

                stock_quantity__lte=models.F(
                    "minimum_stock"
                )

            ).count()


            # =====================================================
            # SALES REPORT
            # =====================================================

            total_sales = Sale.objects.aggregate(

                total=Coalesce(
                    Sum("grand_total"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # PAID SALES
            # =====================================================

            total_paid_sales = Sale.objects.aggregate(

                total=Coalesce(
                    Sum("paid_amount"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # TODAY SALES
            # =====================================================

            today_sales = Sale.objects.filter(

                sale_date__gte=today_start,

                sale_date__lt=tomorrow_start

            ).aggregate(

                total=Coalesce(
                    Sum("grand_total"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            today_sales_count = Sale.objects.filter(

                sale_date__gte=today_start,

                sale_date__lt=tomorrow_start

            ).count()


            # =====================================================
            # CURRENT MONTH SALES
            # =====================================================

            monthly_sales = Sale.objects.filter(

                sale_date__gte=month_start,

                sale_date__lt=next_month_start

            ).aggregate(

                total=Coalesce(
                    Sum("grand_total"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # PAYMENT REPORT
            # =====================================================

            total_payments = Payment.objects.aggregate(

                total=Coalesce(
                    Sum("amount"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # TODAY PAYMENTS
            # =====================================================

            today_payments = Payment.objects.filter(

                payment_date__gte=today_start,

                payment_date__lt=tomorrow_start

            ).aggregate(

                total=Coalesce(
                    Sum("amount"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # CURRENT MONTH PAYMENTS
            # =====================================================

            monthly_payments = Payment.objects.filter(

                payment_date__gte=month_start,

                payment_date__lt=next_month_start

            ).aggregate(

                total=Coalesce(
                    Sum("amount"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # EXPENSE REPORT
            # =====================================================

            total_expenses = Expense.objects.aggregate(

                total=Coalesce(
                    Sum("amount"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # TODAY EXPENSES
            # =====================================================

            today_expenses = Expense.objects.filter(

                expense_date__gte=today_start,

                expense_date__lt=tomorrow_start

            ).aggregate(

                total=Coalesce(
                    Sum("amount"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # CURRENT MONTH EXPENSES
            # =====================================================

            monthly_expenses = Expense.objects.filter(

                expense_date__gte=month_start,

                expense_date__lt=next_month_start

            ).aggregate(

                total=Coalesce(
                    Sum("amount"),
                    Decimal("0.00")
                )

            )["total"] or Decimal("0.00")


            # =====================================================
            # NET PROFIT
            # =====================================================

            net_profit = (

                total_sales

                - total_expenses

            )


            # =====================================================
            # FINAL RESPONSE
            # =====================================================

            return Response(

                {

                    "status": True,


                    "customers": {

                        "total": total_customers,

                        "active": active_customers,

                        "inactive": inactive_customers,

                        "outstanding": float(
                            total_outstanding
                        ),

                    },


                    "products": {

                        "total": total_products,

                        "active": active_products,

                        "low_stock": low_stock_products,

                    },


                    "sales": {

                        "total": float(
                            total_sales
                        ),

                        "paid": float(
                            total_paid_sales
                        ),

                        "today": float(
                            today_sales
                        ),

                        "today_count":
                            today_sales_count,

                        "this_month": float(
                            monthly_sales
                        ),

                    },


                    "payments": {

                        "total": float(
                            total_payments
                        ),

                        "today": float(
                            today_payments
                        ),

                        "this_month": float(
                            monthly_payments
                        ),

                    },


                    "expenses": {

                        "total": float(
                            total_expenses
                        ),

                        "today": float(
                            today_expenses
                        ),

                        "this_month": float(
                            monthly_expenses
                        ),

                    },


                    "profit": {

                        "net_profit": float(
                            net_profit
                        ),

                    },


                    "report_date": str(
                        today
                    ),

                },

                status=status.HTTP_200_OK

            )


        except Exception as error:

            print(
                "REPORT API ERROR:",
                str(error)
            )

            return Response(

                {

                    "status": False,

                    "message":
                        "Unable to generate reports.",

                    "error":
                        str(error),

                },

                status=status.HTTP_500_INTERNAL_SERVER_ERROR

            )