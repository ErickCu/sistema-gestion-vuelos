from django.contrib import admin
from .models import Destino, SolicitudVuelo


@admin.register(Destino)
class DestinoAdmin(admin.ModelAdmin):
    list_display = ['nombre', 'codigo', 'activo', 'fecha_creacion']
    list_filter = ['activo', 'fecha_creacion']
    search_fields = ['nombre', 'codigo']
    ordering = ['nombre']


@admin.register(SolicitudVuelo)
class SolicitudVueloAdmin(admin.ModelAdmin):
    list_display = ['id', 'usuario', 'destino', 'fecha_viaje', 'estado', 'fecha_creacion']
    list_filter = ['estado', 'fecha_viaje', 'fecha_creacion']
    search_fields = ['usuario__username', 'usuario__email', 'destino__nombre']
    ordering = ['-fecha_creacion']
    readonly_fields = ['fecha_creacion', 'fecha_actualizacion']
    
    fieldsets = (
        ('Información Principal', {
            'fields': ('usuario', 'destino', 'fecha_viaje', 'estado')
        }),
        ('Detalles', {
            'fields': ('notas', 'operador_reserva', 'fecha_reserva', 'notificacion_enviada')
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_actualizacion'),
            'classes': ('collapse',)
        }),
    )
