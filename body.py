import bpy,json,os
parts=[]
for y,a,b in [(0.23,.047,.29),(-.045,.077,.136),(-.19,.056,.055)]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=7)
 m=bpy.context.object.data
 parts.append([[[round(v.co.x*a,5),round(v.co.y*b+y,5),round(v.co.z*a,5)] for v in m.vertices],[list(p.vertices) for p in m.polygons]])
json.dump(parts,open(os.path.join(os.path.dirname(__file__),'body.json'),'w'))
