extends SceneTree

func _initialize():
 call_deferred("test")

func test():
 var game=load("res://field.tscn").instantiate()
 root.add_child(game)
 game.strike_wall(400)
 assert(game.rubble.size()==50)
 var start_y=game.rubble[49].position.y
 for i in 75:
  await physics_frame
 print("RigidBody3D rubble count ",game.rubble.size()," | Y ",start_y," -> ",game.rubble[49].position.y)
 assert(game.rubble[49].position.y<start_y)
 quit()
