import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from django.contrib.auth.models import User
from tarefas.models import Tarefa, Categoria, ConviteCompartilhamento

pytestmark = pytest.mark.django_db


@pytest.fixture
def client():
    return APIClient()


@pytest.fixture
def user1():
    return User.objects.create_user(username="alice", password="1234")


@pytest.fixture
def user2():
    return User.objects.create_user(username="bob", password="1234")


def autenticar(client, username, password="1234"):
    url = reverse("login")
    resp = client.post(url, {"username": username, "password": password})
    token = resp.data["access"]
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")


def test_criar_tarefa(client, user1):
    autenticar(client, user1.username)
    url = reverse("tarefa-list")
    resp = client.post(url, {"titulo": "Teste", "descricao": "Detalhe"})
    assert resp.status_code == 201
    assert Tarefa.objects.filter(usuario=user1, titulo="Teste").exists()


def test_categoria_padrao(user1):
    # sinal cria categorias
    assert Categoria.objects.filter(usuario=user1).count() >= 4


def test_compartilhar_cria_convite(client, user1, user2):
    tarefa = Tarefa.objects.create(usuario=user1, titulo="Doc")
    autenticar(client, user1.username)
    url = reverse("tarefa-compartilhar", args=[tarefa.id])
    resp = client.post(url, {"usuarios": [user2.id]})
    assert resp.status_code == 200
    assert ConviteCompartilhamento.objects.filter(tarefa=tarefa, destinatario=user2).exists()


def test_aceitar_convite(client, user1, user2):
    tarefa = Tarefa.objects.create(usuario=user1, titulo="Doc2")
    convite = ConviteCompartilhamento.objects.create(tarefa=tarefa, remetente=user1, destinatario=user2)
    autenticar(client, user2.username)
    url = reverse("convite-aceitar", args=[convite.id])
    resp = client.post(url)
    assert resp.status_code == 200
    convite.refresh_from_db()
    assert convite.aceito is True
    assert tarefa in user2.tarefas_compartilhadas.all() 