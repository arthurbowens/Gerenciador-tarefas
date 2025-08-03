"""
URL configuration for tarefa_python project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from tarefas.views import TarefaViewSet, RegistroUsuarioView, CustomTokenObtainPairView, CategoriaViewSet, UsuarioViewSet, ConviteViewSet

router = DefaultRouter()
router.register(r'tarefas', TarefaViewSet, basename='tarefa')
router.register(r'categorias', CategoriaViewSet, basename='categoria')
router.register(r'usuarios', UsuarioViewSet, basename='usuario')
router.register(r'convites', ConviteViewSet, basename='convite')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/auth/registro/', RegistroUsuarioView.as_view(), name='registro'),
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='login'),
]
