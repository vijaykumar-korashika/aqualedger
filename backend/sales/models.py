from django.db import models
from customers.models import Customer
from products.models import Product


class Sale(models.Model):

    PAYMENT_STATUS = (
        ("Paid", "Paid"),
        ("Partial", "Partial"),
        ("Pending", "Pending"),
    )

    PAYMENT_METHOD = (
        ("Cash", "Cash"),
        ("UPI", "UPI"),
        ("Bank", "Bank"),
        ("Credit", "Credit"),
    )

    sale_code = models.CharField(
        max_length=20,
        unique=True,
        blank=True
    )

    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE,
        related_name="sales"
    )

    sale_date = models.DateTimeField(
        auto_now_add=True
    )

    subtotal = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    discount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    grand_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    paid_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD,
        default="Cash"
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS,
        default="Pending"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def save(self, *args, **kwargs):

        if not self.sale_code:

            last = Sale.objects.order_by("id").last()

            if last:
                number = last.id + 1
            else:
                number = 1

            self.sale_code = f"AQL-SAL-{number:03d}"

        super().save(*args, **kwargs)

    def __str__(self):

        return self.sale_code


class SaleItem(models.Model):

    sale = models.ForeignKey(
        Sale,
        on_delete=models.CASCADE,
        related_name="items"
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE
    )

    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    unit_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    total_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    def __str__(self):

        return (
            f"{self.sale.sale_code} - "
            f"{self.product.product_name}"
        )