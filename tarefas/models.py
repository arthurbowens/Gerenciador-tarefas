from django.db import models
from django.contrib.auth.models import User


class Categoria(models.Model):
    """Categorias criadas por cada usuário para organizar tarefas."""

    usuario = models.ForeignKey(User, on_delete=models.CASCADE, related_name="categorias")
    nome = models.CharField(max_length=100)
    criada_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("usuario", "nome")
        ordering = ["nome"]
        verbose_name = "Categoria"
        verbose_name_plural = "Categorias"

    def __str__(self):  # noqa: D401
        return self.nome


class Tarefa(models.Model):
    """Modelo representando uma tarefa pertencente a um usuário."""

    usuario = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="tarefas",
        verbose_name="Usuário",
    )
    titulo = models.CharField(max_length=255, verbose_name="Título")
    descricao = models.TextField(blank=True, verbose_name="Descrição")
    concluida = models.BooleanField(default=False, verbose_name="Concluída")
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="tarefas",
    )
    compartilhada_com = models.ManyToManyField(
        User,
        blank=True,
        related_name="tarefas_compartilhadas",
        verbose_name="Compartilhada com",
    )
    criada_em = models.DateTimeField(auto_now_add=True, verbose_name="Criada em")
    atualizada_em = models.DateTimeField(auto_now=True, verbose_name="Atualizada em")

    class Meta:
        ordering = ["-criada_em"]
        verbose_name = "Tarefa"
        verbose_name_plural = "Tarefas"

    def __str__(self) -> str:  # noqa: D401
        return self.titulo


class ConviteCompartilhamento(models.Model):
    tarefa = models.ForeignKey(Tarefa, on_delete=models.CASCADE, related_name="convites")
    remetente = models.ForeignKey(User, on_delete=models.CASCADE, related_name="convites_enviados")
    destinatario = models.ForeignKey(User, on_delete=models.CASCADE, related_name="convites_recebidos")
    aceito = models.BooleanField(default=False)
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("tarefa", "destinatario")
        ordering = ["-criado_em"]
        verbose_name = "Convite de Compartilhamento"
        verbose_name_plural = "Convites de Compartilhamento"

    def __str__(self):
        return f"Convite {self.tarefa} -> {self.destinatario}"
