"""Aritmética didáctica acotada: no ejecuta nombres, llamadas ni código Python."""

import ast
import math
import operator

BINARY = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
}
UNARY = {ast.UAdd: operator.pos, ast.USub: operator.neg}


def calculate(expression: str) -> float | int:
    if len(expression) > 200:
        raise ValueError("La expresión supera 200 caracteres.")
    try:
        tree = ast.parse(expression, mode="eval")
    except (SyntaxError, ValueError) as error:
        raise ValueError("Expresión aritmética no válida.") from error
    if len(list(ast.walk(tree))) > 60:
        raise ValueError("La expresión es demasiado compleja.")

    def evaluate(node):
        if isinstance(node, ast.Constant) and type(node.value) in {int, float}:
            result = node.value
        elif isinstance(node, ast.UnaryOp) and type(node.op) in UNARY:
            result = UNARY[type(node.op)](evaluate(node.operand))
        elif isinstance(node, ast.BinOp) and type(node.op) in BINARY:
            left, right = evaluate(node.left), evaluate(node.right)
            if isinstance(node.op, ast.Pow) and abs(right) > 12:
                raise ValueError("El exponente debe estar entre -12 y 12.")
            result = BINARY[type(node.op)](left, right)
        else:
            raise ValueError("Solo se admiten números y operadores +, -, *, /, %, **.")
        if isinstance(result, complex) or not math.isfinite(result) or abs(result) > 1e15:
            raise ValueError("El resultado debe ser real, finito y de magnitud <= 10^15.")
        return result

    try:
        return evaluate(tree.body)
    except (ArithmeticError, OverflowError) as error:
        raise ValueError("Operación aritmética no válida.") from error
