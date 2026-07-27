extends Node3D
class_name ChunkGeneratorGD

const CHUNK_SIZE = Vector3i(16, 256, 16)
var noise = FastNoiseLite.new()

func _ready():
	noise.seed = 12345
	noise.noise_type = FastNoiseLite.TYPE_PERLIN
	noise.frequency = 0.02

func generate_chunk_mesh(chunk_pos: Vector2i) -> MeshInstance3D:
	var st = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	
	var world_offset_x = chunk_pos.x * CHUNK_SIZE.x
	var world_offset_z = chunk_pos.y * CHUNK_SIZE.z
	
	for x in range(CHUNK_SIZE.x):
		for z in range(CHUNK_SIZE.z):
			var wx = world_offset_x + x
			var wz = world_offset_z + z
			var height = int(40 + noise.get_noise_2d(wx, wz) * 25)
			
			for y in range(height):
				add_voxel_quads(st, Vector3(x, y, z))
				
	var mesh = st.commit()
	var mesh_instance = MeshInstance3D.new()
	mesh_instance.mesh = mesh
	return mesh_instance

func add_voxel_quads(st: SurfaceTool, pos: Vector3):
	st.set_color(Color(0.28, 0.63, 0.21))
	# Top quad
	st.add_vertex(pos + Vector3(0, 1, 1))
	st.add_vertex(pos + Vector3(1, 1, 1))
	st.add_vertex(pos + Vector3(1, 1, 0))
	st.add_vertex(pos + Vector3(0, 1, 1))
	st.add_vertex(pos + Vector3(1, 1, 0))
	st.add_vertex(pos + Vector3(0, 1, 0))
