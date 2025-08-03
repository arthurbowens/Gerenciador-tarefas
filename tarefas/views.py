from django.contrib.auth.models import User
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db import models

from .models import Tarefa, Categoria, ConviteCompartilhamento
from .serializers import TarefaSerializer, UsuarioRegistroSerializer, CategoriaSerializer, UsuarioSerializer, ConviteSerializer


class CategoriaViewSet(viewsets.ModelViewSet):
    serializer_class = CategoriaSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Categoria.objects.filter(usuario=self.request.user)

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)


class TarefaViewSet(viewsets.ModelViewSet):
    """ViewSet CRUD para Tarefas associadas ao usuário autenticado."""

    serializer_class = TarefaSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["concluida", "categoria"]

    def get_queryset(self):
        # Tarefas do usuário ou compartilhadas com ele
        user = self.request.user
        return Tarefa.objects.filter(models.Q(usuario=user) | models.Q(compartilhada_com=user)).distinct()

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def compartilhar(self, request, pk=None):
        """Endpoint POST /tarefas/{id}/compartilhar/ com lista de user_ids"""
        tarefa = self.get_object()
        if tarefa.usuario != request.user:
            return Response({"detail": "Somente o criador pode compartilhar"}, status=403)
        ids = request.data.get("usuarios", [])
        for uid in ids:
            if uid == request.user.id:
                continue
            user = User.objects.filter(id=uid).first()
            if not user:
                continue
            ConviteCompartilhamento.objects.get_or_create(tarefa=tarefa, remetente=request.user, destinatario=user)
        return Response({"detail": "Convites enviados"})


class RegistroUsuarioView(generics.CreateAPIView):
    """Endpoint para criação de novos usuários."""

    queryset = User.objects.all()
    serializer_class = UsuarioRegistroSerializer
    permission_classes = [permissions.AllowAny]


class CustomTokenObtainPairView(TokenObtainPairView):
    """Delegando para Simple JWT mas mantendo nomes em pt-br."""

    permission_classes = [permissions.AllowAny]


class UsuarioViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UsuarioSerializer
    permission_classes = [permissions.IsAuthenticated]


class ConviteViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ConviteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ConviteCompartilhamento.objects.filter(destinatario=self.request.user, aceito=False)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def aceitar(self, request, pk=None):
        convite = self.get_object()
        convite.aceito = True
        convite.save()
        convite.tarefa.compartilhada_com.add(request.user)
        return Response({"detail": "Convite aceito"})

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def recusar(self, request, pk=None):
        convite = self.get_object()
        convite.delete()
        return Response({"detail": "Convite recusado"})
