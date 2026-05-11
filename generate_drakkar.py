import bpy
import math
import os

# ==========================================
# 1. NETTOYAGE DE LA SCÈNE
# ==========================================
def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    # Nettoyer les collections orphelines
    for block in bpy.data.meshes:
        if block.users == 0:
            bpy.data.meshes.remove(block)
    for block in bpy.data.materials:
        if block.users == 0:
            bpy.data.materials.remove(block)

clear_scene()

# ==========================================
# 2. CRÉATION DES MATÉRIAUX
# ==========================================
def create_material(name, hex_color, metallic=0.0, roughness=0.5):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    
    # Conversion Hex to RGBA
    hex_color = hex_color.lstrip('#')
    r = int(hex_color[0:2], 16) / 255.0
    g = int(hex_color[2:4], 16) / 255.0
    b = int(hex_color[4:6], 16) / 255.0
    
    # SRGB to Linear (Blender utilise l'espace colorimétrique linéaire)
    r = math.pow(r, 2.2)
    g = math.pow(g, 2.2)
    b = math.pow(b, 2.2)
    
    if bsdf:
        bsdf.inputs['Base Color'].default_value = (r, g, b, 1.0)
        bsdf.inputs['Metallic'].default_value = metallic
        bsdf.inputs['Roughness'].default_value = roughness
    return mat

mat_hull = create_material("Mat_Wood", "#3E2712", 0.0, 0.85)
mat_dragon = create_material("Mat_Gold", "#DAA520", 0.6, 0.4)
mat_sail = create_material("Mat_Sail", "#1A1A1A", 0.0, 0.95)
mat_mast = create_material("Mat_Mast", "#4A3520", 0.0, 0.9)
mat_rope = create_material("Mat_Rope", "#8B7355", 0.0, 0.9)

mat_shield_red = create_material("Mat_Shield_Red", "#C41E3A", 0.2, 0.6)
mat_shield_blue = create_material("Mat_Shield_Blue", "#1B4F72", 0.2, 0.6)
mat_shield_gold = create_material("Mat_Shield_Gold", "#8B6914", 0.5, 0.5)
shield_mats = [mat_shield_red, mat_shield_blue, mat_shield_gold]

# ==========================================
# 3. CRÉATION DE LA COQUE
# ==========================================
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
hull = bpy.context.active_object
hull.name = "Hull"
# Dimension de base : 1.4m large, 6m long, 1.2m haut
hull.scale = (1.4, 6.0, 1.2)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

# Subdiviser pour arrondir la forme
bpy.ops.object.modifier_add(type='SUBSURF')
hull.modifiers["Subdivision"].levels = 2
hull.modifiers["Subdivision"].render_levels = 2
bpy.ops.object.shade_smooth()
hull.data.materials.append(mat_hull)

# ==========================================
# 4. TÊTE DE DRAGON (PROUE) & POUPE
# ==========================================
# Proue (Avant, Y positif)
bpy.ops.mesh.primitive_cylinder_add(radius=0.15, depth=1.5, location=(0, 3.2, 0.8))
dragon_neck = bpy.context.active_object
dragon_neck.name = "DragonNeck"
dragon_neck.rotation_euler[0] = math.radians(-30) # Penché vers l'avant
dragon_neck.data.materials.append(mat_dragon)

bpy.ops.mesh.primitive_cube_add(size=0.4, location=(0, 3.6, 1.4))
dragon_head = bpy.context.active_object
dragon_head.name = "DragonHead"
dragon_head.rotation_euler[0] = math.radians(20)
bpy.ops.object.modifier_add(type='SUBSURF')
dragon_head.modifiers["Subdivision"].levels = 1
bpy.ops.object.shade_smooth()
dragon_head.data.materials.append(mat_dragon)

# Poupe (Arrière, Y négatif)
bpy.ops.mesh.primitive_cylinder_add(radius=0.1, depth=1.2, location=(0, -3.1, 0.5))
poupe = bpy.context.active_object
poupe.name = "Poupe"
poupe.rotation_euler[0] = math.radians(30)
poupe.data.materials.append(mat_hull)

# ==========================================
# 5. MÂT ET VOILE
# ==========================================
# Mât
bpy.ops.mesh.primitive_cylinder_add(radius=0.1, depth=4.5, location=(0, 0, 2.0))
mast = bpy.context.active_object
mast.name = "Mast"
mast.data.materials.append(mat_mast)

# Voile
bpy.ops.mesh.primitive_plane_add(size=3.5, location=(0, 0.15, 2.5))
sail = bpy.context.active_object
sail.name = "Sail"
sail.rotation_euler[0] = math.radians(90)
sail.scale[1] = 0.7 # Hauteur de la voile
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
# Donner un effet bombé
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.subdivide(number_cuts=5)
bpy.ops.object.mode_set(mode='OBJECT')
# Simple déformation via Proportional Editing ou Lattice en vrai, on utilise un Cast ou on la laisse plate pour le code simple
sail.data.materials.append(mat_sail)

# ==========================================
# 6. BOUCLIERS
# ==========================================
shield_radius = 0.35
shield_depth = 0.05
num_shields = 8

for i in range(num_shields):
    y_pos = -2.5 + i * 0.7
    mat = shield_mats[i % 3]
    
    # Flanc Droit (X positif)
    bpy.ops.mesh.primitive_cylinder_add(radius=shield_radius, depth=shield_depth, location=(0.75, y_pos, 0.2))
    shield_r = bpy.context.active_object
    shield_r.name = f"Shield_R_{i+1}"
    shield_r.rotation_euler[1] = math.radians(90)
    shield_r.data.materials.append(mat)
    
    # Flanc Gauche (X négatif)
    bpy.ops.mesh.primitive_cylinder_add(radius=shield_radius, depth=shield_depth, location=(-0.75, y_pos, 0.2))
    shield_l = bpy.context.active_object
    shield_l.name = f"Shield_L_{i+1}"
    shield_l.rotation_euler[1] = math.radians(90)
    shield_l.data.materials.append(mat)

# ==========================================
# 7. ORGANISATION ET HIERARCHIE
# ==========================================
# Grouper tout dans une collection
drakkar_col = bpy.data.collections.new("Drakkar_Collection")
bpy.context.scene.collection.children.link(drakkar_col)

# Convertir en liste pour ne pas rater d'éléments en modifiant la collection
objects_to_move = list(bpy.context.scene.collection.objects)
for obj in objects_to_move:
    if obj.name not in ["Camera", "Light", "Drakkar_Collection"]:
        drakkar_col.objects.link(obj)
        bpy.context.scene.collection.objects.unlink(obj)

# Parentage à la coque (Optionnel)
for obj in drakkar_col.objects:
    if obj != hull:
        # Assurer que l'objet n'a pas déjà de parent pour éviter les cycles
        if not obj.parent:
            obj.parent = hull

# ==========================================
# 8. EXPORT GLB
# ==========================================
# Exporte dans le dossier de travail courant ou le dossier du fichier
filepath = bpy.data.filepath
if filepath:
    export_path = os.path.join(os.path.dirname(filepath), "drakkar_export.glb")
else:
    # Sauvegarde sur le bureau par défaut si le .blend n'est pas enregistré
    desktop = os.path.join(os.path.join(os.environ['USERPROFILE']), 'Desktop')
    export_path = os.path.join(desktop, "Site internet", "Site WEB", "Viking Sauvage", "TEST 3D", "drakkar_export.glb")

print(f"Exporting GLB to: {export_path}")

# Assurez-vous d'être en mode objet
if bpy.context.object and bpy.context.object.mode != 'OBJECT':
    bpy.ops.object.mode_set(mode='OBJECT')

# Sélectionner uniquement le drakkar
bpy.ops.object.select_all(action='DESELECT')
for obj in drakkar_col.objects:
    obj.select_set(True)

# Définir la coque comme objet actif
bpy.context.view_layer.objects.active = hull

bpy.ops.export_scene.gltf(
    filepath=export_path,
    use_selection=False,
    export_format='GLB',
    export_apply=True
)

print("Génération et export terminés avec succès !")
