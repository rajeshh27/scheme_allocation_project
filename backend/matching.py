def parse_age_group(age_group):
    """Returns an approximate age for the group to check against min/max limits."""
    if not age_group: return 25
    if "Below 18" in age_group: return 17
    if "18–25" in age_group: return 22
    if "26–40" in age_group: return 35
    if "41–60" in age_group: return 50
    if "Above 60" in age_group: return 65
    return 25

def match_scheme(user, scheme):
    # 1. Age Check
    user_age = parse_age_group(user.ageGroup)
    if scheme.min_age and user_age < scheme.min_age:
        return False
    if scheme.max_age and user_age > scheme.max_age:
        return False

    # 2. Gender Check (Handle "Any")
    if scheme.gender and scheme.gender != "Any" and scheme.gender != user.gender:
        return False

    # 3. Work Status Check
    if scheme.work_status and scheme.work_status != "Any" and scheme.work_status != user.workStatus:
        return False

    # 4. Income Group Check
    if scheme.income_group and scheme.income_group != "Any":
        # Simple string match for prototype. In real app, parse "Below 1L" -> value < 100000
        if scheme.income_group != user.familyIncome:
            return False

    # 5. Living Area Check
    if scheme.living_area and scheme.living_area != "Any" and scheme.living_area != user.livingArea:
        return False

    # 6. Special Category
    if scheme.special_category:
        if not user.specialCategory or scheme.special_category not in user.specialCategory:
            return False

    return True
