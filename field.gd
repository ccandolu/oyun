extends Node3D
var camera = Camera3D.new()
var armies = []
var kits = []
var active = []
var door = Node3D.new()
var shots = []
var rubble = []
var breaks = 0
var fired = 0
var wet = 0.0
var rain = false
var stone = 300.0
var left = 135.0
var underway = false
var done = false
var status = Label.new()
var center = Vector3(520,0,350)
var az = -0.52
var zoom = 1070.0
var clock = 0.0
var breach = Vector3(595,0,350)
var control = Vector3(922,0,350)
var held = 0.0
var auto_test = "--check-battle" in OS.get_cmdline_user_args()

func box(parent, at, size, color):
 var o = MeshInstance3D.new()
 o.mesh = BoxMesh.new()
 o.mesh.size = size
 var mat = StandardMaterial3D.new()
 mat.albedo_color = Color(color)
 if color in ["c8aa7b","d9bd95","f3d8aa","dcb98a"]:
  mat.albedo_texture = load("res://stone.jpg")
  mat.uv1_triplanar = true
  mat.uv1_world_triplanar = true
  mat.uv1_scale = Vector3.ONE*0.022
  mat.albedo_color = Color("fff7e8")
 o.material_override = mat
 parent.add_child(o)
 o.position = at
 return o

func model(index):
 var raw = FileAccess.get_file_as_bytes("res://u%d.bin" % index).to_float32_array()
 var b = SurfaceTool.new()
 b.begin(Mesh.PRIMITIVE_TRIANGLES)
 for i in range(0,raw.size(),9):
  b.set_normal(Vector3(raw[i+3],raw[i+4],raw[i+5]))
  b.set_color(Color(raw[i+6],raw[i+7],raw[i+8]))
  b.add_vertex(Vector3(raw[i],raw[i+1],raw[i+2]))
 var mat = StandardMaterial3D.new()
 mat.vertex_color_use_as_albedo = true
 mat.cull_mode = BaseMaterial3D.CULL_DISABLED
 b.set_material(mat)
 return b.commit()

func spawn(team,kind,x,z):
 var root = Node3D.new()
 add_child(root)
 root.position = Vector3(x,0,z)
 var m = MultiMesh.new()
 m.transform_format = MultiMesh.TRANSFORM_3D
 m.mesh = kits[team*4+kind]
 var cols = [7,7,5,1][kind]
 var count = [49,42,25,3][kind]
 var gap = [8,8,13,25][kind]
 m.instance_count = count
 for j in count:
  m.set_instance_transform(j,Transform3D(Basis(Vector3.UP,PI*team),Vector3((j%cols-(cols-1)*0.5)*gap,0,(floor(float(j)/cols)-floor(count/float(cols))*0.5+0.5)*gap)))
 var o = MultiMeshInstance3D.new()
 o.multimesh = m
 root.add_child(o)
 var tag = Label3D.new()
 tag.billboard = BaseMaterial3D.BILLBOARD_ENABLED
 tag.font_size = 42
 tag.outline_size = 12
 tag.position.y = 44
 tag.pixel_size = 0.41
 root.add_child(tag)
 armies.append({"node":root,"team":team,"hp":100.0,"kind":kind,"mesh":m,"tag":tag,"wait":0.0,"move":null,"attack":team==1,"vel":Vector3.ZERO,"brace":false,"push":Vector3.ZERO,"spirit":100.0,"ammo":9,"reload":0.0,"tired":0.0})

func _ready():
 add_child(camera)
 camera.fov = 40
 camera.far = 4000
 var sun = DirectionalLight3D.new()
 add_child(sun)
 sun.rotation_degrees = Vector3(-49,-37,0)
 sun.shadow_enabled = true
 sun.directional_shadow_max_distance = 2300
 sun.light_energy = 1.6
 var env = Environment.new()
 env.background_mode = Environment.BG_COLOR
 env.background_color = Color("746746")
 env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color = Color("ffebce")
 env.ambient_light_energy = 0.63
 camera.environment = env
 var floor_node = MeshInstance3D.new()
 floor_node.mesh = PlaneMesh.new()
 floor_node.mesh.size = Vector2(1600,1000)
 var mat = StandardMaterial3D.new()
 mat.albedo_texture = load("res://terrain.jpg")
 floor_node.material_override = mat
 add_child(floor_node)
 floor_node.position = Vector3(600,0,350)
 var base = StaticBody3D.new()
 add_child(base)
 var shape = CollisionShape3D.new()
 shape.shape=BoxShape3D.new()
 shape.shape.size=Vector3(1600,2,1000)
 base.add_child(shape)
 base.position=Vector3(600,-1,350)
 add_child(door)
 for n in range(-4,5):
  var par = door if n==0 else self
  var z = 350+n*63
  box(par,Vector3(595,17,z),Vector3(18,34,63),"c8aa7b")
  box(par,Vector3(594,24,z-27),Vector3(29,48,20),"d9bd95")
  for j in 8:
   box(par,Vector3(595,37,z-25+j*7),Vector3(18,6,4),"f3d8aa")
 for x in range(672,1080,32):
  for z in range(120,595,32):
   if abs(z-350)<60 or abs(z-350)>260-(x-610)*0.425 or x%3==0: continue
   box(self,Vector3(x,7,z),Vector3(19,14,16),"dcb98a")
   box(self,Vector3(x,16,z),Vector3(21,5,18),"a24130")
 box(self,control,Vector3(48,2,48),"ffbc35")
 for i in 8: kits.append(model(i))
 for n in 3:
  spawn(0,n,399,211+137*n)
  spawn(0,2-n,284,216+137*n)
  spawn(1,n,685,214+137*n)
  spawn(1,n%2,826,214+137*n)
 spawn(0,3,180,343)
 var bg = ColorRect.new()
 bg.color = Color(0.04,0.09,0.11,0.94)
 bg.size = Vector2(1280,52)
 add_child(bg)
 add_child(status)
 status.position = Vector2(25,13)
 status.add_theme_font_size_override("font_size",19)
 status.modulate = Color("ffe6aa")
 var tip = Label.new()
 tip.text = "  Sol tık • seç     Sağ tık • ilerle     A • tümü     F • hücum    B • savun    Y • yağış     Boşluk • başlat / durdur     Q E • döndür     Tekerlek • yakınlaş     R • yeniden  "
 tip.position = Vector2(86,676)
 tip.add_theme_constant_override("outline_size",7)
 add_child(tip)
 var music = AudioStreamPlayer.new()
 music.stream = load("res://march.mp3")
 music.volume_db = -16
 music.stream.loop=true
 add_child(music)
 if not auto_test and DisplayServer.get_name()!="headless":music.play()
 pick_all()
 if auto_test:
  charge()
  underway = true
  for i in 3000:
   battle(0.05)
   if done: break
  print(status.text," | Atış ",fired," | Gedik ",breaks)
  for q in shots:q.o.queue_free()
  shots.clear()
  music.stream=null
  get_tree().quit(0 if done else 1)

func pick_all():
 active = armies.filter(func(u):return u.team==0 and u.hp>0)

func charge():
 for u in active:
  u.brace = false
  u.attack = true
  u.move = null

func _unhandled_input(e):
 if e is InputEventKey and e.pressed and not e.echo:
  match e.keycode:
   KEY_SPACE: underway = not underway
   KEY_A: pick_all()
   KEY_F: charge()
   KEY_B:
    for u in active:
     u.attack=false
     u.brace=true
     u.move=null
   KEY_Y: rain = not rain
   KEY_R: get_tree().reload_current_scene()
 if e is InputEventMouseButton and e.pressed:
  if e.button_index==MOUSE_BUTTON_WHEEL_UP: zoom = max(280,zoom-76)
  if e.button_index==MOUSE_BUTTON_WHEEL_DOWN: zoom = min(1360,zoom+76)
  var pt = Plane(Vector3.UP,0).intersects_ray(camera.project_ray_origin(e.position),camera.project_ray_normal(e.position))
  if pt==null: return
  if e.button_index==MOUSE_BUTTON_LEFT:
   var best = 66
   for u in armies:
    var r = pt.distance_to(u.node.position)
    if r<best and u.team==0 and u.hp>0:
     best = r
     active = [u]
  if e.button_index==MOUSE_BUTTON_RIGHT:
   for j in active.size():
    active[j].move = Vector3(clamp(pt.x,65,1070),0,clamp(pt.z+(j-(active.size()-1)*0.5)*57,115,585))
    active[j].attack = false
    active[j].brace=false

func strike_wall(amount):
 if stone<=0:return
 stone=max(0,stone-amount)
 if stone>0:return
 door.visible=false
 breaks+=1
 if auto_test:return
 for i in 50:
  var piece=RigidBody3D.new()
  piece.mass=5.0
  piece.gravity_scale=14
  piece.can_sleep=true
  add_child(piece)
  var size=Vector3(randf_range(2,6),randf_range(2,5),randf_range(2,6))
  var hitbox=CollisionShape3D.new()
  hitbox.shape=BoxShape3D.new()
  hitbox.shape.size=size
  piece.add_child(hitbox)
  box(piece,Vector3.ZERO,size,"c8aa7b")
  piece.position=breach+Vector3((i%2)*8-4,5+floor(i/10.0)*6,(i%10)*6-27)
  piece.linear_velocity=Vector3(randf_range(-48,48),randf_range(0,43),randf_range(-23,23))
  piece.angular_velocity=Vector3(randf(),randf(),randf())*10
  rubble.append(piece)

func shoot(u,goal):
 var gun=u.kind==3
 var start=u.node.position+Vector3.UP*9
 var time=max(0.2,start.distance_to(goal)/(235.0 if gun else 150.0))
 if not gun and stone>0:time=max(time,1.65)
 var end=goal+Vector3.UP*(12 if goal==breach else 3)
 var v=(end-start)/time+Vector3.UP*81*time
 var o=box(self,start,Vector3.ONE*4 if gun else Vector3(6,0.65,0.65),"29221c" if gun else "ffeaba")
 shots.append({"o":o,"v":v,"team":u.team,"gun":gun,"age":0.0})
 u.ammo-=1
 u.reload=clock+4
 fired+=1

func wound(u,amount,impulse):
 u.hp=max(0,u.hp-amount)
 u.node.visible=u.hp>0
 u.push+=impulse
 u.spirit=max(0,u.spirit-amount*0.85)

func projectiles(dt):
 for q in shots.duplicate():
  var o=q.o
  var old=o.position
  var a=Vector3(0,-162,sin(clock*0.54)*(4 if not rain else 13))
  o.position+=q.v*dt+0.5*a*dt*dt
  q.v+=a*dt
  o.rotation.z=atan2(q.v.y,q.v.x)
  q.age+=dt
  var collision=false
  if (old.x-595)*(o.position.x-595)<=0 and o.position.y<35:
   if abs(o.position.z-350)<32:
    if stone>0:
     strike_wall(44 if q.gun else 1)
     collision=true
   else:collision=true
  if not collision and o.position.y<10:
   for u in armies:
    if u.hp<=0 or u.team==q.team:continue
    if o.position.distance_to(u.node.position)<29:
     wound(u,(18 if q.gun else 8)*(0.55 if u.brace else 1.0),q.v.normalized()*(24 if q.gun else 2))
     collision=true
     break
  if collision or o.position.y<=0 or q.age>5:
   o.queue_free()
   shots.erase(q)

func battle(dt):
 wet=move_toward(wet,1.0 if rain else 0.0,dt*0.17)
 projectiles(dt)
 clock += dt
 left -= dt
 var at_fort = false
 for u in armies:
  if u.hp<=0: continue
  var pos = u.node.position
  if u.ammo==0 and clock>u.reload:u.ammo=9
  var target = null
  var distance = 9999.0
  for v in armies:
   if u.team==v.team or v.hp<=0: continue
   var r = pos.distance_to(v.node.position)
   if r<distance:
    target = v
    distance = r
  if target==null:
   endgame(u.team==0)
   return
  var range_hit = [54,196,57,440][u.kind]
  var firing = u.team==0 and stone>0 and u.attack
  var goal = u.move
  u.wait -= dt
  if pos.distance_to(control)<47 and u.team==0: at_fort=true
  if firing:
   goal = breach
   if pos.distance_to(goal)<range_hit:
    goal=null
    if u.wait<=0:
     if u.kind in [1,3]:
      if u.ammo>0:shoot(u,breach)
     else:strike_wall(5)
     u.wait=2.8
  elif goal==null and (stone<=0 or u.kind==1):
   if distance<=range_hit and u.wait<=0:
    if u.kind in [1,3]:
     if u.ammo>0:shoot(u,target.node.position)
    else:
     var d=pos.direction_to(target.node.position)
     var factor=clamp(u.vel.dot(d)/42,0,1.3) if u.kind==2 else 0.0
     if target.kind==0 and target.brace and factor>0.35:
      wound(u,17*factor,-d*44)
      factor=0
     wound(target,(11+14*factor*factor)*(0.71 if target.brace else 1),d*(factor*66))
     u.vel*=0.2
    u.wait=[1.4,1.7,1.3,3.5][u.kind]
   elif distance>range_hit and u.attack and stone<=0: goal=target.node.position
  var desired=Vector3.ZERO
  if goal!=null:
   if (pos.x-595)*(goal.x-595)<0:
    if stone>0: goal=Vector3(550,0,350)
    elif abs(pos.z-350)>21: goal=Vector3(595+sign(pos.x-595)*28,0,350)
   var pace=[24,22,42,13][u.kind]*(1-0.32*wet)*(1-u.tired*0.18)
   if breaks and pos.distance_to(breach)<40:pace*=0.6
   desired=pos.direction_to(goal)*min(pace,pos.distance_to(goal)*2)
   if u.move!=null and pos.distance_to(u.move)<4: u.move=null
  u.tired=move_toward(u.tired,1.0 if desired.length()>0 else 0.0,dt*0.03)
  u.vel=u.vel.move_toward(desired,dt*(36 if u.kind==2 else 59))
  var np=pos+dt*(u.vel+u.push)
  np.y=0
  np.x=clamp(np.x,42,1120)
  np.z=clamp(np.z,95,610)
  if abs(np.x-595)<14 and (stone>0 or abs(np.z-350)>32):np.x=580 if pos.x<595 else 610
  u.node.position=np
  u.push*=exp(-dt*4)
 for i in armies.size():
  var a=armies[i]
  for j in i:
   var b=armies[j]
   if a.hp*b.hp==0:continue
   var d=a.node.position-b.node.position
   if d.length()<48:
    var push=d.normalized()*min(49-d.length(),dt*13)
    a.node.position+=push
    b.node.position-=push
 held = held+dt if at_fort else 0.0
 if held>=8 or left<=0: endgame(held>=8)

func endgame(won):
 done=true
 status.text=("ZAFER" if won else "YENİLGİ")+"    •    R ile tekrar oyna"

func _physics_process(dt):
 if underway and not done:battle(dt)

func _process(dt):
 if done:return
 az+=dt*(float(Input.is_key_pressed(KEY_E))-float(Input.is_key_pressed(KEY_Q)))
 center.x=clamp(center.x+dt*260*(float(Input.is_key_pressed(KEY_RIGHT))-float(Input.is_key_pressed(KEY_LEFT))),170,1000)
 center.z=clamp(center.z+dt*260*(float(Input.is_key_pressed(KEY_DOWN))-float(Input.is_key_pressed(KEY_UP))),100,600)
 camera.position=center+Vector3(sin(az)*0.73,0.68,cos(az)*0.73)*zoom
 camera.look_at(center)
 camera.environment.ambient_light_energy=0.63-wet*0.28
 if done:return
 for u in armies:
  u.tag.text=["Piyade","Okçu","Süvari","Topçu"][u.kind]+" "+str(int(u.hp))+"%"
  u.tag.modulate=Color("ffd476") if u in active else (Color("f7d9ff") if u.team else Color.WHITE)
  u.mesh.visible_instance_count=ceili(u.mesh.instance_count*u.hp/100)
 status.text="MEYDAN IV    /    1453       •       Sur %d       •       %d sn       •       Altın hedefi 8 sn tut veya orduyu yen.       %s"%[stone,left,"" if underway else "DURAKLATILDI"]
