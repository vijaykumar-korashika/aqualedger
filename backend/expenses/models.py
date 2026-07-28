from django.db import models


class Expense(models.Model):

    EXPENSE_TYPES = (
        ("Feed", "Feed"),
        ("Medicine", "Medicine"),
        ("Transport", "Transport"),
        ("Electricity", "Electricity"),
        ("Labour", "Labour"),
        ("Maintenance", "Maintenance"),
        ("Equipment", "Equipment"),
        ("Rent", "Rent"),
        ("Other", "Other"),
    )

    PAYMENT_MODES = (
        ("Cash", "Cash"),
        ("UPI", "UPI"),
        ("Bank Transfer", "Bank Transfer"),
        ("Cheque", "Cheque"),
    )

    expense_code = models.CharField(
        max_length=20,
        unique=True,
        blank=True
    )

    expense_type = models.CharField(
        max_length=50,
        choices=EXPENSE_TYPES
    )

    description = models.CharField(
        max_length=255
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    expense_date = models.DateField()

    payment_mode = models.CharField(
        max_length=30,
        choices=PAYMENT_MODES,
        default="Cash"
    )

    reference_number = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    notes = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )


    def save(self, *args, **kwargs):

        if not self.expense_code:

            last_expense = Expense.objects.order_by("id").last()

            if last_expense:

                number = last_expense.id + 1

            else:

                number = 1

            self.expense_code = (
                f"AQL-EXP-{number:03d}"
            )

        super().save(*args, **kwargs)


    def __str__(self):

        return (
            f"{self.expense_code} - "
            f"{self.description}"
        )