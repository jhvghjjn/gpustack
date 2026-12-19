import pytest

from gpustack.api.exceptions import BadRequestException
from gpustack.schemas.models import RoleSpec
from gpustack.validation.pd.roles import validate_roles


class _Model:
    def __init__(self, roles):
        self.roles = roles
        self.disaggregation = None
        self.replicas = 1
        self.scaling_schedule = None


@pytest.mark.parametrize(
    "field,value",
    [
        ("host_mounts", ["relative/path"]),
        ("host_mounts", ["/data/../secret"]),
        ("files", {"relative/file": "content"}),
        ("files", {"/opt/../secret": "content"}),
    ],
)
def test_role_paths_must_be_absolute_and_normalized(field, value):
    role = RoleSpec(name="prefill", **{field: value})
    with pytest.raises(BadRequestException):
        validate_roles(_Model([role]))


def test_role_paths_accept_absolute_destinations():
    role = RoleSpec(
        name="prefill",
        host_mounts=["/data/runtime"],
        files={"/opt/runtime/patched.py": "print('ok')\n"},
    )
    validate_roles(_Model([role]))
