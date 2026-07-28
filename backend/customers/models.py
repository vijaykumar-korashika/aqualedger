from django.db import models

class Customer(models.Model):

    customer_code = models.CharField(max_length=20, unique=True)

    customer_name = models.CharField(max_length=100)

    phone = models.CharField(max_length=10, unique=True)

    village = models.CharField(max_length=100)

    pond = models.DecimalField(max_digits=6, decimal_places=2)

    outstanding = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    next_due = models.DateField(null=True, blank=True)

    STATUS = (
        ("Active", "Active"),
        ("Overdue", "Overdue"),
        ("Closed", "Closed"),
    )

    status = models.CharField(max_length=20, choices=STATUS, default="Active")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.customer_name

    def save(self, *args, **kwargs):

        if not self.customer_code:

            last = Customer.objects.order_by("id").last()

            if last:
                number = last.id + 1
            else:
                number = 1

            self.customer_code = f"AQL-CUS-{number:03d}"

        super().save(*args, **kwargs)