from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Categoria

DEFAULT_CATEGORIES = ["Trabalho", "Pessoal", "Compras", "Estudos"]


@receiver(post_save, sender=User)
def criar_categorias_padrao(sender, instance, created, **kwargs):
    if created:
        for nome in DEFAULT_CATEGORIES:
            Categoria.objects.get_or_create(usuario=instance, nome=nome) 