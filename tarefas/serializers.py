from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Tarefa, Categoria, ConviteCompartilhamento


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ("id", "nome")
        read_only_fields = ("id",)


class TarefaSerializer(serializers.ModelSerializer):
    categoria = CategoriaSerializer(read_only=True)
    categoria_id = serializers.PrimaryKeyRelatedField(
        queryset=Categoria.objects.all(), write_only=True, source="categoria", required=False, allow_null=True
    )
    compartilhada_com_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        write_only=True,
        source="compartilhada_com",
        required=False,
    )
    compartilhada_com = serializers.StringRelatedField(many=True, read_only=True)

    class Meta:
        model = Tarefa
        fields = (
            "id",
            "usuario",
            "titulo",
            "descricao",
            "concluida",
            "categoria",
            "categoria_id",
            "compartilhada_com",
            "compartilhada_com_ids",
            "criada_em",
            "atualizada_em",
        )
        read_only_fields = ("id", "usuario", "criada_em", "atualizada_em", "compartilhada_com")


class ConviteSerializer(serializers.ModelSerializer):
    tarefa = serializers.StringRelatedField()
    remetente = serializers.StringRelatedField()

    class Meta:
        model = ConviteCompartilhamento
        fields = ("id", "tarefa", "remetente", "criado_em")


class UsuarioRegistroSerializer(serializers.ModelSerializer):
    senha = serializers.CharField(write_only=True, style={"input_type": "password"})

    class Meta:
        model = User
        fields = ("id", "username", "senha")
        read_only_fields = ("id",)

    def create(self, validated_data):
        username = validated_data["username"]
        password = validated_data["senha"]
        usuario = User.objects.create_user(username=username, password=password)
        return usuario 


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username") 