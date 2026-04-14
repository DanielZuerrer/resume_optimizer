#import "layout.typ" : resume

#let static = yaml("static.yaml")
#let optimized = yaml("optimized.yaml")

#resume(..static, ..optimized)
