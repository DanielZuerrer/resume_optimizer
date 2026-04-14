#import "layout.typ" : resume

#let static = yaml("static.yaml")
#let master = yaml("master.yaml")

#resume(..static, ..master)
